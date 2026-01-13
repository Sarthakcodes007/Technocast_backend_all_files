import React from "react";
import { HeroScene } from "../components/three/HeroScene";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardTitle } from "../components/ui/card";
import { motion } from "framer-motion";
import ScrollingBanner from "../components/ScrollingBanner";
import ContactForm from "../components/ContactForm";
import FAQSection from "../components/FAQSection";
import RiveDisplay from "../components/RiveDisplay";

const Landing: React.FC = () => {
  return (
    <div className="min-h-screen w-full bg-background text-foreground overflow-x-hidden">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative min-h-screen w-full flex items-center justify-center overflow-hidden pt-20 lg:pt-0">
        <HeroScene />
        <div className="container relative z-10 px-4 md:px-6 flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-16">
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left max-w-2xl">
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-slate-900 to-slate-700 dark:from-white dark:to-white/70"
              >
                The Future of <br className="hidden sm:inline" />
                Strategic Forecasting
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="mt-6 text-lg md:text-xl text-slate-600 dark:text-neutral-300"
              >
                Technocast leverages advanced AI agents to provide real-time market intelligence, patent analysis, and technology roadmapping.
              </motion.p>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6 }}
                className="mt-8 flex flex-col sm:flex-row gap-4"
              >
                <Button size="lg" className="rounded-full text-lg px-8 bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-neutral-200">
                  Get Started
                </Button>
                <Button size="lg" variant="outline" className="rounded-full text-lg px-8 border-slate-200 text-slate-900 hover:bg-slate-100 dark:border-white/20 dark:text-white dark:hover:bg-white/10">
                  Learn More
                </Button>
              </motion.div>
          </div>

          {/* Rive Animation: Orange Robot (Greeting) */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="w-full max-w-[500px] h-[400px] lg:h-[600px] relative flex items-center justify-center"
          >
             {/* Glow Effect */}
             <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(249,115,22,0.4)_0%,transparent_70%)] blur-2xl transform scale-75" />
             
             <div className="w-full h-full relative z-10">
                <RiveDisplay 
                    src="/rive/ai-agent.riv" 
                    className="w-full h-full" 
                />
             </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-background">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col lg:flex-row items-center gap-12 mb-16">
             <div className="flex-1 text-center lg:text-left">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">Intelligence Reimagined</h2>
                <p className="mt-4 text-muted-foreground text-lg max-w-2xl mx-auto lg:mx-0">
                  Our suite of AI agents works around the clock to deliver actionable insights for your business.
                </p>
             </div>
             {/* Rive Animation: AI Tech */}
            <div className="flex-1 w-full h-[300px] max-w-[500px]">
               <RiveDisplay src="/rive/ai-tech.riv" className="w-full h-full" />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard title="Market Analysis" />
            <FeatureCard title="Global Research" />
            <FeatureCard title="Patent Search" />
            <FeatureCard title="Tech Forecasting" />
          </div>
        </div>
      </section>

      {/* Comprehensive Technocast Section */}
      <section className="py-24 bg-muted/30">
        <div className="container px-4 md:px-6 space-y-24">
            
            {/* Part 1: Catering to R&D Needs */}
            <div className="flex flex-col lg:flex-row items-center gap-12">
                <div className="flex-1 space-y-6 order-2 lg:order-1">
                    <div className="inline-block rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-800 dark:bg-blue-900 dark:text-blue-100">
                        R&D Acceleration
                    </div>
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">Catering to Every R&D Need</h2>
                    <p className="text-muted-foreground text-lg">
                        Technocast serves as your dedicated R&D backbone. Our suite of tools streamlines the entire innovation lifecycle—from initial ideation to market deployment.
                    </p>
                    <ul className="space-y-4 text-lg text-slate-700 dark:text-slate-300">
                        <li className="flex items-start gap-3">
                            <span className="mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-green-500/20 text-green-600">✓</span>
                            <span><strong>Rapid Information Retrieval:</strong> Access global patents and research papers instantly.</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <span className="mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-green-500/20 text-green-600">✓</span>
                            <span><strong>Component Sourcing:</strong> Automate Bill of Materials (BOM) analysis and supply chain discovery.</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <span className="mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-green-500/20 text-green-600">✓</span>
                            <span><strong>Regulatory Compliance:</strong> Verify certifications and standards automatically.</span>
                        </li>
                    </ul>
                </div>
                <div className="flex-1 w-full h-[400px] flex items-center justify-center order-1 lg:order-2">
                     <RiveDisplay src="/rive/message-sent.riv" className="w-full h-full" />
                </div>
            </div>

            {/* Part 2: Technology Forecasting */}
            <div className="flex flex-col-reverse lg:flex-row items-center gap-12">
                <div className="flex-1 w-full h-[400px] flex items-center justify-center">
                    <RiveDisplay src="/rive/human-machine.riv" className="w-full h-full" />
                </div>
                <div className="flex-1 space-y-6">
                    <div className="inline-block rounded-full bg-purple-100 px-3 py-1 text-sm font-semibold text-purple-800 dark:bg-purple-900 dark:text-purple-100">
                        Strategic Foresight
                    </div>
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">Advanced Technology Forecasting</h2>
                    <p className="text-muted-foreground text-lg">
                        Stay ahead of the curve with our AI-driven forecasting engines. We don't just analyze the present; we map the future.
                    </p>
                    <ul className="space-y-4 text-lg text-slate-700 dark:text-slate-300">
                        <li className="flex items-start gap-3">
                            <span className="mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-purple-500/20 text-purple-600">⚡</span>
                            <span><strong>Trend Prediction:</strong> Identify emerging technologies before they go mainstream.</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <span className="mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-purple-500/20 text-purple-600">⚡</span>
                            <span><strong>Market Intelligence:</strong> Real-time tracking of competitor moves and financial shifts.</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <span className="mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-purple-500/20 text-purple-600">⚡</span>
                            <span><strong>Strategic Roadmapping:</strong> Visualize the path from concept to dominance.</span>
                        </li>
                    </ul>
                </div>
            </div>

        </div>
      </section>

      {/* Summit Section (Preserved Content, New UI) */}
      <section className="py-24 bg-muted/50">
         <div className="container px-4 md:px-6 flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1 space-y-6">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">Made for the AI Impact Summit</h2>
                <p className="text-muted-foreground text-lg">
                    Technocast is built to accelerate the vision of the AI Impact Summit 2026. By democratizing access to high-level strategic forecasting and patent intelligence, we empower innovators in Bharat to lead the global AI revolution. Our platform transforms raw data into actionable insights, mirroring the summit's goal of harnessing AI for sustainable economic and societal progress.
                </p>
                <ul className="space-y-2">
                    <li className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-blue-500" />
                        <span>Driving Indigenous Innovation</span>
                    </li>
                    <li className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-blue-500" />
                        <span>Ethical AI & Strategic Sovereignty</span>
                    </li>
                     <li className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-blue-500" />
                        <span>Future-Ready Technology Roadmapping</span>
                    </li>
                </ul>
            </div>
            <div className="flex-1 w-full">
                <div className="relative h-[400px] flex items-center justify-center">
                    {/* Rive Animation: Cute Chatbot (Summit) */}
                    <RiveDisplay src="/rive/cute-chatbot.riv" className="w-full h-full" />
                </div>
            </div>
         </div>
      </section>

      {/* Scrolling Banner Section */}

      <ScrollingBanner />

      <FAQSection />
      
      <ContactForm />

      <Footer />
    </div>
  );
};

const FeatureCard = ({ title }: { title: string }) => {
    return (
        <motion.div whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
            <Card className="h-full border-border/50 bg-card/50 backdrop-blur-sm hover:bg-card transition-colors flex flex-col items-center justify-center py-8 text-center">
                <CardContent className="p-0">
                    <CardTitle className="text-xl font-bold">{title}</CardTitle>
                </CardContent>
            </Card>
        </motion.div>
    )
}

export default Landing;
