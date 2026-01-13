import React from "react";

const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-[#1e2258] text-neutral-200 mt-100">
      <div className="max-w-7xl px-6 py-16">

        <div className="grid grid-cols-1 md:grid-cols-3 gap-14">

          {/* Identity */}
          <div>
            <h3 className="text-lg font-semibold tracking-wide text-orange-400 mb-4">
              Technocast
            </h3>
            <p className="text-sm leading-relaxed text-neutral-300 max-w-sm">
              Technocast is a technology intelligence and foresight initiative
              enabling structured analysis of emerging technologies for policy,
              industry, and strategic decision-making.
            </p>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-base font-semibold tracking-wide text-orange-400 mb-4">
              Contact
            </h4>

            <div className="space-y-3 text-sm text-neutral-300">
              <p>
                <span className="text-neutral-100 font-medium">Phone:</span>{" "}
                +91 83181 30899
              </p>
              <p>
                <span className="text-neutral-100 font-medium">Email:</span>{" "}
                pandeysarthak1510@gmail.com
              </p>
            </div>
          </div>

          {/* Address */}
          <div>
            <h4 className="text-base font-semibold tracking-wide text-orange-400 mb-4">
              Address
            </h4>

            <div className="rounded-xl border border-white/15 bg-white/5 p-5">
              <p className="text-sm leading-relaxed text-neutral-300 mb-4">
                Delhi Technological University (DTU)<br />
                Shahbad Daulatpur,<br />
                Main Bawana Road,<br />
                Delhi – 110042, India
              </p>

              <div className="w-full h-40 rounded-lg overflow-hidden border border-white/10 mb-3">
                 <iframe 
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3497.997443658253!2d77.11692047550337!3d28.74947167560098!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390d0138a74f7da7%3A0xf09fad626ad263bd!2sDelhi%20Technological%20University!5e0!3m2!1sen!2sin!4v1709664654321!5m2!1sen!2sin" 
                    width="100%" 
                    height="100%" 
                    style={{ border: 0 }} 
                    allowFullScreen 
                    loading="lazy" 
                    referrerPolicy="no-referrer-when-downgrade"
                    title="DTU Location"
                  ></iframe>
              </div>

              <a
                href="https://www.google.com/maps?q=Delhi+Technological+University"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#b6c4ff] hover:text-white transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 11c1.657 0 3-1.343 3-3S13.657 5 12 5 9 6.343 9 8s1.343 3 3 3z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19.5 8c0 7-7.5 13-7.5 13S4.5 15 4.5 8a7.5 7.5 0 1115 0z"
                  />
                </svg>
                View on Google Maps
              </a>
            </div>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="mt-14 border-t border-white/15 pt-6 text-center text-xs text-neutral-400 tracking-wide">
          © {new Date().getFullYear()} Technocast · All rights reserved
        </div>

      </div>
    </footer>
  );
};

export default Footer;
