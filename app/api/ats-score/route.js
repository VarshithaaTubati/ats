/*
import { NextResponse } from "next/server";
import { supabase } from "../../../lib/supabaseClient";

export async function POST(request) {
  try {
    const { applicantId, requiredSkills } = await request.json();

    if (!applicantId || !requiredSkills) {
      return NextResponse.json(
        { error: "applicantId and requiredSkills are required" },
        { status: 400 }
      );
    }

    // 1️⃣ Get applicant skills
    const { data: applicant, error } = await supabase
      .from("applicants")
      .select("skills")
      .eq("id", applicantId)
      .single();

    if (error || !applicant) {
      return NextResponse.json(
        { error: "Applicant not found" },
        { status: 404 }
      );
    }

    const applicantSkills = applicant.skills || [];

    // 2️⃣ Calculate ATS score
    const matched = requiredSkills.filter(skill =>
      applicantSkills.includes(skill)
    );

    const score = Math.round(
      (matched.length / requiredSkills.length) * 100
    );

    const status = score >= 60 ? "Shortlisted" : "Rejected";

    // 3️⃣ Update DB
    await supabase
      .from("applicants")
      .update({
        ats_score: score,
        status: status
      })
      .eq("id", applicantId);

    return NextResponse.json({
      ats_score: score,
      status,
      matched_skills: matched
    });

  } catch (err) {
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}
*/

import { NextResponse } from "next/server";
import { supabase } from "../../../lib/supabaseClient";

export async function POST(request) {
  try {
    const { applicantId, jobRoleId } = await request.json();

    if (!applicantId || !jobRoleId) {
      return NextResponse.json(
        { error: "applicantId and jobRoleId are required" },
        { status: 400 }
      );
    }

    // 1️⃣ Fetch applicant skills
    const { data: applicant, error: applicantError } = await supabase
      .from("applicants")
      .select("skills")
      .eq("id", applicantId)
      .single();

    if (applicantError || !applicant) {
      return NextResponse.json(
        { error: "Applicant not found" },
        { status: 404 }
      );
    }

    // 2️⃣ Fetch job role required skills
    const { data: job, error: jobError } = await supabase
      .from("job_roles")
      .select("required_skills")
      .eq("id", jobRoleId)
      .single();

    if (jobError || !job) {
      return NextResponse.json(
        { error: "Job role not found" },
        { status: 404 }
      );
    }

    const applicantSkills = (applicant.skills || []).map(s => s.toLowerCase());
    const requiredSkills = (job.required_skills || []).map(s => s.toLowerCase());

    // 3️⃣ ATS score calculation
    const matchedSkills = requiredSkills.filter(skill =>
      applicantSkills.includes(skill)
    );

    const atsScore =
      requiredSkills.length === 0
        ? 0
        : Math.round((matchedSkills.length / requiredSkills.length) * 100);

    const status = atsScore >= 60 ? "Shortlisted" : "Rejected";

    // 4️⃣ Update applicant record
    await supabase
      .from("applicants")
      .update({
        ats_score: atsScore,
        status
      })
      .eq("id", applicantId);

    return NextResponse.json({
      ats_score: atsScore,
      status,
      matched_skills: matchedSkills,
      total_required_skills: requiredSkills.length
    });

  } catch (err) {
    console.error("ATS scoring error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
