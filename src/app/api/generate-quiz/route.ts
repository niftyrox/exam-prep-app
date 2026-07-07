import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import prisma from "@/lib/prisma";

// Initialize Gemini Client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

const RequestSchema = z.object({
  notes: z.string().min(5, "Notes must be at least 5 characters long."),
});

// We define the schema using standard string literals.
// This prevents bundler issues while maintaining identical behavior.
const geminiResponseSchema = {
  type: "object",
  properties: {
    title: { 
      type: "string", 
      description: "A concise title for the quiz." 
    },
    questions: {
      type: "array",
      description: "List of multiple choice questions.",
      items: {
        type: "object",
        properties: {
          questionText: { type: "string" },
          explanation: { type: "string" },
          options: {
            type: "array",
            items: {
              type: "object",
              properties: {
                optionText: { type: "string" },
                isCorrect: { type: "boolean" }
              },
              required: ["optionText", "isCorrect"]
            }
          }
        },
        required: ["questionText", "explanation", "options"]
      }
    }
  },
  required: ["title", "questions"]
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validationResult = RequestSchema.safeParse(body);
    
    if (!validationResult.success) {
      return NextResponse.json(
        { error: "Invalid input data structure", details: validationResult.error.format() },
        { status: 400 }
      );
    }

    const { notes } = validationResult.data;

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY environment variable is missing." },
        { status: 500 }
      );
    }

    // Configure the model to output strict JSON complying with the schema
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
        // Cast as any here to satisfy TypeScript compiler without importing internal type definitions
        responseSchema: geminiResponseSchema as any,
        temperature: 0.2,
      },
    });

    const prompt = `Generate a multiple-choice quiz based on these study notes. Ensure exactly one option is correct per question.\n\nNotes:\n${notes}`;
    
    const result = await model.generateContent(prompt);
    const textResponse = result.response.text();

    if (!textResponse) {
      return NextResponse.json(
        { error: "Failed to generate quiz content." },
        { status: 500 }
      );
    }

    const parsedQuiz = JSON.parse(textResponse);

    // Save to PostgreSQL database
    const savedQuiz = await prisma.quiz.create({
      data: {
        title: parsedQuiz.title,
        notes: notes,
        questions: {
          create: parsedQuiz.questions.map((q: any) => ({
            questionText: q.questionText,
            explanation: q.explanation,
            options: {
              create: q.options.map((o: any) => ({
                optionText: o.optionText,
                isCorrect: o.isCorrect,
              })),
            },
          })),
        },
      },
      include: {
        questions: {
          include: {
            options: true,
          },
        },
      },
    });

    return NextResponse.json({ quiz: savedQuiz }, { status: 201 });
  } catch (error) {
    console.error("Gemini Quiz generation error:", error);
    return NextResponse.json(
      { error: "An error occurred while generating the quiz." },
      { status: 500 }
    );
  }
}