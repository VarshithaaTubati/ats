import { parseResume } from "@/lib/resumeParser";
import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseClient";
import pdf from "pdf-parse";

export const runtime = "nodejs";

function cleanResumeText(text) {
  return text
    .replace(/[^\x20-\x7E\n]/g, "") // remove weird symbols
    .replace(/[ \t]+/g, " ")   // only collapse spaces, NOT newlines
    .replace(/\n{3,}/g, "\n\n") // keep section spacing
    .replace(/ \n/g, "\n")          // fix line breaks
    .trim();
}

export async function POST(request) {
  try {
    const formData = await request.formData();
    const applicantId = formData.get("applicant_id");
    const file = formData.get("file");

    if (!file || !applicantId) {
      return NextResponse.json(
        { error: "File and applicant_id are required" },
        { status: 400 }
      );
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Only PDF files are allowed" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    //  PDF TEXT EXTRACTION (NO WORKERS, NO TURBOPACK ISSUES)
    const parsed = await pdf(buffer);
    const resumeText = parsed.text;
    const cleanedText = cleanResumeText(resumeText);
    //const parsedData = parseResume(cleanedText);
    //  Parse resume fields
    const parsedData = await parseResume(cleanedText, supabase);
    console.log("PARSED DATA:", parsedData);


    const fileName = `${applicantId}_${Date.now()}.pdf`;

    const { error: uploadError } = await supabase.storage
      .from("resumes")
      .upload(fileName, buffer, {
        contentType: "application/pdf",
        upsert: true,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: uploadError.message },
        { status: 500 }
      );
    }

    const { data } = supabase.storage
      .from("resumes")
      .getPublicUrl(fileName);

    await supabase
      .from("applicants")
      .update({
        resume_url: data.publicUrl,
        resume_text: cleanedText,
        //  parsed fields
        phone: parsedData.phone,
        skills: parsedData.skills,
        education: parsedData.education,
        experience: parsedData.experience,
      })
      .eq("id", applicantId);

    return NextResponse.json({
      message: "Resume uploaded & parsed successfully",
      full_text_length: cleanedText.length,
      preview: cleanedText.substring(0, 10000),
    });

  } catch (err) {
    console.error("❌ Resume upload failed:", err);
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}
