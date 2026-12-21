import { Link } from 'react-router-dom';
import { ArrowRight, Search, Globe, FileCheck2 } from 'lucide-react';

export default function Landing() {
  const token = localStorage.getItem('token');

  const scrollToSection = (e) => {
    e.preventDefault();
    const section = document.getElementById('how-it-works');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 overflow-x-hidden">
      {/* 50/50 Split-Screen Hero (ResearchGate Editorial Style) */}
      <section className="grid lg:grid-cols-2 min-h-[calc(100vh-4rem)]">
        {/* Left Panel: Soft Grey + Clean Typography */}
        <div className="bg-[#F1F4F4] flex items-center justify-center px-5 sm:px-8 py-12 sm:py-16 lg:px-20">
          <div className="max-w-lg w-full">
            <p className="text-xs font-bold tracking-widest uppercase text-teal-600 mb-4">
              ABOUT AGENTRESEARCH
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold text-gray-950 tracking-tight leading-[1.15] mb-6">
              We exist to empower researchers.
            </h1>
            <p className="text-gray-600 text-sm sm:text-base leading-relaxed mb-8">
              Manual literature reviews and scattered browser tabs slow down discovery. Our autonomous 3-agent architecture—Planner, Live Web Researcher, and Technical Writer—collaborates in real time to turn any complex topic into a structured, cited research report in seconds.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to={token ? '/workspace' : '/auth'}
                className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-md text-sm font-semibold transition shadow-sm"
              >
                Start researching free <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                onClick={scrollToSection}
                className="text-sm font-semibold text-gray-700 hover:text-teal-600 px-3 py-3 transition cursor-pointer"
              >
                Explore architecture
              </button>
            </div>
          </div>
        </div>

        {/* Right Panel: Full-Bleed Editorial Photo */}
        <div className="relative min-h-[260px] sm:min-h-[380px] lg:min-h-full bg-gray-200 overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1581093588401-fbb62a02f120?auto=format&fit=crop&w=1400&q=85"
            alt="Researcher working in modern lab"
            className="w-full h-full object-cover object-center"
          />
        </div>
      </section>

      {/* Editorial Text Section (ResearchGate Style Information Block) */}
      <section className="max-w-4xl mx-auto px-5 sm:px-6 py-16 sm:py-24">
        <h2 className="text-2xl sm:text-4xl font-serif font-bold text-gray-950 tracking-tight mb-8">
          How we empower academic discovery.
        </h2>

        <div className="space-y-6 text-gray-700 text-base sm:text-lg leading-relaxed font-normal">
          <p>
            It is researchers who create value for everyone who uses the AgentResearch platform. Our commitment to serving the academic and technical community informs every architectural and engineering decision we make.
          </p>
          <p>
            For too long, literature surveys have been fragmented across dozens of open tabs and unverified summaries. Our platform automates the tedious synthesis phase—connecting the topics you care about with live internet sources and structured technical breakdowns.
          </p>
          <p>
            How can an engineering student or researcher find the most relevant, up-to-date insights for their thesis or project? How can literature reviews be completed in seconds instead of days? Our autonomous multi-agent pipeline bridges this gap, keeping the core tools fast, structured, and freely accessible.
          </p>
        </div>
      </section>

      {/* Architecture Cards Section */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-5 sm:px-6 pb-20 sm:pb-24 scroll-mt-16">
        <div className="max-w-2xl mb-12 sm:mb-14">
          <p className="text-xs font-bold tracking-widest uppercase text-teal-600 mb-2">
            MULTI-AGENT PIPELINE
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-950 tracking-tight">
            Three specialized AI agents working in sequence.
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6 sm:gap-8">
          <div className="border border-gray-200 rounded-lg p-6 sm:p-8 hover:border-teal-500/60 transition">
            <div className="w-10 h-10 rounded-md bg-teal-50 text-teal-600 flex items-center justify-center mb-5">
              <Search className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-gray-950 mb-2">1. Planner Agent</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Deconstructs your research topic into focused, high-precision web search queries to ensure broad academic and technical coverage.
            </p>
          </div>

          <div className="border border-gray-200 rounded-lg p-6 sm:p-8 hover:border-teal-500/60 transition">
            <div className="w-10 h-10 rounded-md bg-teal-50 text-teal-600 flex items-center justify-center mb-5">
              <Globe className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-gray-950 mb-2">2. Researcher Agent</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Retrieves live data across the web, extracts key findings, and logs verified source URLs without hallucinations.
            </p>
          </div>

          <div className="border border-gray-200 rounded-lg p-6 sm:p-8 hover:border-teal-500/60 transition">
            <div className="w-10 h-10 rounded-md bg-teal-50 text-teal-600 flex items-center justify-center mb-5">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-gray-950 mb-2">3. Writer Agent</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Compiles all verified notes into a structured, publication-ready Markdown report complete with executive summaries and clickable citations.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}