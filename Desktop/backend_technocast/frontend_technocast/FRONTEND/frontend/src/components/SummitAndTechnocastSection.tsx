import React from "react";

const SummitAndTechnocastSection: React.FC = () => {
  return (
    <section className="w-full bg-neutral-100 py-20">
      {/* Add small horizontal padding to give cards breathing room on mobile and desktop */}
      <div className="w-full px-3 sm:px-6">
        <div className="flex flex-col lg:flex-row gap-8 w-full">

          {/* LEFT CARD – AI Impact Summit & YuVAI */}
          <div className="lg:w-[28%] w-full lg:pr-2">
            <div className="h-full rounded-2xl bg-neutral-50 border border-neutral-200 shadow-md p-5">
              <h2 className="text-3xl font-semibold bg-gradient-to-r from-purple-700 to-blue-600 bg-clip-text text-transparent mb-4">
                AI Impact Summit
              </h2>
              <p className="text-sm leading-relaxed text-neutral-700 mb-6">
                The AI Impact Summit serves as a national platform bringing together
                policymakers, researchers, industry leaders, and students to examine
                the role of artificial intelligence in governance, industry, and
                societal transformation.
              </p>
              <div className="border-t border-neutral-200 pt-5">
                <h3 className="text-xl font-semibold bg-gradient-to-r from-purple-700 to-blue-600 bg-clip-text text-transparent mb-4">
                  Powered by YuVAI
                </h3>
                <p className="text-sm leading-relaxed text-neutral-600 mb-6">
                  YuVAI is a youth-driven initiative dedicated to developing responsible,
                  indigenous AI solutions while nurturing future technology leadership
                  across academic and public institutions.
                </p>
                {/* Mini Stats */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg bg-neutral-100 p-3 text-center border border-neutral-200">
                    <p className="text-xl font-semibold text-orange-400">10+</p>
                    <p className="text-xs text-neutral-600">Domains Covered</p>
                  </div>
                  <div className="rounded-lg bg-neutral-100 p-3 text-center border border-neutral-200">
                    <p className="text-xl font-semibold text-orange-400">1000+</p>
                    <p className="text-xs text-neutral-600">Participants</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT CARD – Technocast */}
          <div className="lg:w-[72%] w-full lg:pl-2">
            <div className="h-full rounded-2xl bg-neutral-50 border border-neutral-200 shadow-lg p-6">
              <h2 className="text-5xl font-bold text-center bg-gradient-to-r from-purple-700 to-blue-600 bg-clip-text text-transparent mb-6">
                Technocast
              </h2>
              <p className="text-base leading-relaxed text-neutral-700 max-w-4xl mx-auto mb-10 text-center">
                Technocast is a multi-agent technology intelligence and forecasting
                platform designed to transform fragmented data from patents, research
                publications, market reports, and media sources into structured,
                decision-ready insights. What traditionally requires months of manual
                analysis is accomplished within hours through automated research,
                knowledge graphs, and predictive analytics.
              </p>
              {/* Feature Tags - Slightly larger width & increased spacing */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-8 gap-y-4 mb-10 justify-items-center">
                {[
                  "S-Curve Analysis",
                  "Gartner Hype Cycle",
                  "Technology Readiness Levels (TRL)",
                  "Signal Detection",
                  "Technology Convergence",
                  "Knowledge Graph Intelligence",
                ].map((item) => (
                  <span
                    key={item}
                    className="min-w-[220px] max-w-[250px] w-full rounded-full border border-neutral-300 bg-white-300 px-4 py-2 text-sm text-orange-400 flex justify-center text-center shadow-sm"
                  >
                    {item}
                  </span>
                ))}
              </div>
              <div className="rounded-xl bg-neutral-100 border border-blue-200 p-4">
                <p className="text-sm leading-relaxed text-grey-200 text-center max-w-3xl mx-auto">
                  By enabling proactive decision-making, Technocast empowers
                  organizations to identify emerging technologies early, assess
                  national and industrial impact, and drive self-reliant innovation
                  with clarity and confidence.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default SummitAndTechnocastSection;
