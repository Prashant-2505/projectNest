import React from "react";
import Head from "next/head";
import SideBar from "./SideBar";

export default function WorkspaceLayout({ title, projectId, children }) {
  const fullTitle = title ? `${title} · ProjectNest` : "ProjectNest";

  return (
    <div className="min-h-screen bg-surface-canvas text-ink-primary">
      <Head>
        <title>{fullTitle}</title>
      </Head>
      <SideBar projectId={projectId} />
      <main className="lg:pl-64 pb-20 lg:pb-10 min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
