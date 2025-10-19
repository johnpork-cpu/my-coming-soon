import { GooeyText } from "@/components/ui/gooey-text";
import { SparklesCore } from "@/components/ui/sparkles";
import { RainbowButton } from "@/components/ui/rainbow-button";
import { ProjectShowcase } from "@/components/ui/project-showcase";

export default function Home() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-black px-4">
      <div className="flex flex-col items-center gap-12 w-full max-w-3xl mx-auto">
        {/* Gooey Morphing Text */}
        <div className="pt-96 pb-4 w-full flex justify-center">
          <GooeyText
            texts={["Welcome", "to", "my", "website"]}
            morphTime={1.2}
            cooldownTime={0.4}
            className="w-full flex justify-center"
            textClassName="bg-clip-text text-transparent bg-gradient-to-b from-white to-white antialiased font-bold text-7xl md:text-[100pt]"
          />
        </div>
        {/* Glowing blue-ish gradient lines - no gap above sparkles */}
        <div className="relative w-full flex flex-col items-center" style={{height: '32px', marginBottom: '-32px'}}>
          <div className="absolute inset-x-20 top-0 bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-[2px] w-3/4 blur-sm" />
          <div className="absolute inset-x-20 top-0 bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-px w-3/4" />
          <div className="absolute inset-x-60 top-0 bg-gradient-to-r from-transparent via-sky-500 to-transparent h-[5px] w-1/4 blur-sm" />
          <div className="absolute inset-x-60 top-0 bg-gradient-to-r from-transparent via-sky-500 to-transparent h-px w-1/4" />
        </div>
        {/* Sparkles */}
        <div className="relative w-full h-60 flex items-center justify-center">
          <SparklesCore
            background="transparent"
            minSize={0.6}
            maxSize={1.4}
            particleDensity={120}
            className="w-full h-full"
            particleColor="#FFFFFF"
            speed={1}
          />
          {/* Radial mask for soft edges */}
          <div className="absolute inset-0 w-full h-full bg-black [mask-image:radial-gradient(350px_200px_at_top,transparent_20%,white)] pointer-events-none"></div>
        </div>
        {/* RainbowButton as mailto link, all caps */}
        <div className="pt-8 flex justify-center">
          <a href="mailto:work@malatom.com" tabIndex={0}>
            <RainbowButton className="text-lg px-12 py-5 shadow-xl tracking-widest font-bold">CONTACT ME</RainbowButton>
          </a>
        </div>
        {/* Projects heading - same size and style as before, no glow, no animation, same font as GooeyText */}
        <div className="flex w-full mt-16 mb-8">
          <div className="flex-1 flex items-start">
            <h2 className="text-6xl md:text-7xl font-bold text-white antialiased">PROJECTS</h2>
          </div>
        </div>
        {/* Project Showcase */}
        <div className="w-full">
          <ProjectShowcase />
        </div>
      </div>
    </div>
  );
}
