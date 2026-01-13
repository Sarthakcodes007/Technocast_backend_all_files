import React from "react";

const images = [
  "/ai-summit-logo.jpeg",
  "/ai-summit.jpeg",
  "/ai.jpg",
  "/modi-banner.jpeg",
];

const ScrollingBanner: React.FC = () => {
  return (
    <div className="relative w-full py-10 bg-muted/30 overflow-hidden">
      <div className="flex w-fit animate-marquee hover:[animation-play-state:paused]">
        {/* Set 1 */}
        <div className="flex gap-8 px-4">
          {images.map((src, index) => (
            <BannerImage key={`1-${index}`} src={src} index={index} />
          ))}
        </div>
        {/* Set 2 */}
        <div className="flex gap-8 px-4">
          {images.map((src, index) => (
            <BannerImage key={`2-${index}`} src={src} index={index} />
          ))}
        </div>
        {/* Set 3 */}
        <div className="flex gap-8 px-4">
          {images.map((src, index) => (
            <BannerImage key={`3-${index}`} src={src} index={index} />
          ))}
        </div>
        {/* Set 4 */}
        <div className="flex gap-8 px-4">
          {images.map((src, index) => (
            <BannerImage key={`4-${index}`} src={src} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
};

const BannerImage = ({ src, index }: { src: string, index: number }) => (
  <div className="relative flex-shrink-0 w-[300px] h-[200px] rounded-xl overflow-hidden shadow-lg border border-border/50 group bg-white">
    <img
      src={src}
      alt={`Banner ${index}`}
      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
    />
  </div>
);

export default ScrollingBanner;
