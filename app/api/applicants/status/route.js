import { NextResponse } from "next/server";
import { supabase } from "../../../../lib/supabaseClient";

export async function PATCH(request) {
  try {
    const { id, status } = await request.json();

    const { data, error } = await supabase
      .from("applicants")
      .update({ status })
      .eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      { message: "Status updated successfully", data },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}

