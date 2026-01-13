import React, { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { useToast } from "./ui/use-toast";
import { Send, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import RiveDisplay from "./RiveDisplay";

const ContactForm: React.FC = () => {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !message) {
      toast({
        title: "Validation Error",
        description: "Please fill in all fields.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
      toast({
        title: "Message Sent",
        description: "We've received your query and will get back to you shortly.",
      });
      setEmail("");
      setMessage("");
    }, 1500);
  };

  return (
    <section className="py-24 bg-background" id="contact-form">
      <div className="container px-4 md:px-6 mx-auto">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-24">
            
            {/* Left: Rive Animation */}
            <motion.div 
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="flex-1 w-full h-[400px] lg:h-[500px] flex items-center justify-center"
            >
                <RiveDisplay src="/rive/get-back-to-you.riv" className="w-full h-full" />
            </motion.div>

            {/* Right: Form */}
            <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="flex-1 w-full max-w-xl"
            >
            <Card className="border-border/50 shadow-xl bg-card/50 backdrop-blur-sm">
                <CardHeader className="text-center space-y-2">
                <CardTitle className="text-3xl font-bold">Get in Touch</CardTitle>
                <CardDescription className="text-lg">
                    Have questions about our AI forecasting? Send us a message.
                </CardDescription>
                </CardHeader>
                <CardContent>
                {submitted ? (
                    <div className="flex flex-col items-center justify-center py-10 space-y-4 text-center animate-in fade-in zoom-in duration-500">
                    <div className="h-16 w-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                        <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
                    </div>
                    <h3 className="text-2xl font-semibold">Thank You!</h3>
                    <p className="text-muted-foreground max-w-md">
                        Your message has been sent successfully. Our team will contact you at {email} shortly.
                    </p>
                    <Button variant="outline" onClick={() => setSubmitted(false)} className="mt-4">
                        Send Another Message
                    </Button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label htmlFor="email" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        Email Address <span className="text-red-500">*</span>
                        </label>
                        <Input
                        id="email"
                        type="email"
                        placeholder="you@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="bg-background"
                        />
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="message" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        Your Query <span className="text-red-500">*</span>
                        </label>
                        <Textarea
                        id="message"
                        placeholder="Tell us what you're looking for..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        required
                        className="min-h-[120px] bg-background"
                        />
                    </div>
                    <Button type="submit" className="w-full text-lg py-6" disabled={loading}>
                        {loading ? (
                        <span className="flex items-center gap-2">
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                            Sending...
                        </span>
                        ) : (
                        <span className="flex items-center gap-2">
                            Submit Query <Send className="h-4 w-4" />
                        </span>
                        )}
                    </Button>
                    </form>
                )}
                </CardContent>
            </Card>
            </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ContactForm;
