import { NextResponse } from "next/server";
import { supabase } from "../../../lib/supabaseClient";

// POST - create applicant
export async function POST(req) {
  try {
    const body = await req.json();

    const {
      full_name,
      date_of_birth,
      email,
      highest_degree,
      years_of_experience,
      preferred_course,
      comments
    } = body;

    // 1️⃣ Required field validation
    if (!full_name || !email) {
      return NextResponse.json(
        { error: "Full name and email are required" },
        { status: 400 }
      );
    }

    // 2️⃣ Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    // 3️⃣ Years of experience validation
    if (
      years_of_experience !== undefined &&
      typeof years_of_experience !== "number"
    ) {
      return NextResponse.json(
        { error: "Years of experience must be a number" },
        { status: 400 }
      );
    }

    // 4️⃣ Insert into DB
    const { data, error } = await supabase
      .from("applicants")
      .insert([
        {
          full_name,
          date_of_birth,
          email,
          highest_degree,
          years_of_experience,
          preferred_course,
          comments
        }
      ])
      .select();

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ applicant: data[0] }, { status: 201 });

  } catch (err) {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }
}

export async function GET(req) {
  // 1️⃣ Read API key from request header
  const apiKey = req.headers.get("x-api-key");

  // 2️⃣ Compare with env key
  if (apiKey !== process.env.ADMIN_API_KEY) {
    return NextResponse.json(
      { error: "Unauthorized access" },
      { status: 401 }
    );
  }

  // 3️⃣ Fetch applicants
  const { data, error } = await supabase
    .from("applicants")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ applicants: data }, { status: 200 });
}
