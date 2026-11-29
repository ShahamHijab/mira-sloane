"use client";

import { emit } from "@/lib/events";

export default function BriefButton() {
  return (
    <button type="button" className="button button-solid" onClick={() => emit("open-brief", null)}>
      Start a project
    </button>
  );
}
