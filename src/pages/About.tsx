import { motion } from "framer-motion";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Heart, Users, Award, Clock, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const team = [
  { name: "Dr. Sarah Johnson", role: "Founder & Lead Therapist", specialty: "Anxiety & Depression" },
  { name: "Dr. Michael Chen", role: "Clinical Director", specialty: "Couples Therapy" },
  { name: "Dr. Emily White", role: "Head of Research", specialty: "Trauma & PTSD" },
];

const values = [
  { icon: Heart, title: "Compassion", description: "We approach every interaction with empathy and understanding." },
  { icon: Users, title: "Accessibility", description: "Quality mental health care should be available to everyone." },
  { icon: Award, title: "Excellence", description: "We maintain the highest standards in therapy and care." },
  { icon: CheckCircle, title: "Confidentiality", description: "Your privacy and trust are our top priorities." },
];

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-20">
        {/* Hero */}
        <section className="bg-muted/30 py-20">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-3xl mx-auto text-center"
            >
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
                Our Mission is Your
                <span className="block bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  Mental Wellness
                </span>
              </h1>
              <p className="text-lg text-muted-foreground mb-8">
                MindSpace was founded with a simple belief: everyone deserves access to 
                quality mental health support. We connect you with licensed professionals 
                and supportive communities to help you thrive.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-8 text-sm">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-1">10,000+</div>
                  <div className="text-muted-foreground">Lives Impacted</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-1">500+</div>
                  <div className="text-muted-foreground">Licensed Therapists</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-1">50+</div>
                  <div className="text-muted-foreground">Countries Served</div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Values */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl font-bold text-foreground mb-4">Our Core Values</h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                These principles guide everything we do at MindSpace.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {values.map((value, index) => (
                <motion.div
                  key={value.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="p-6 rounded-2xl bg-card border border-border shadow-card text-center"
                >
                  <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center mx-auto mb-4">
                    <value.icon className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{value.title}</h3>
                  <p className="text-sm text-muted-foreground">{value.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl font-bold text-foreground mb-4">Leadership Team</h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Meet the dedicated professionals leading our mission.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {team.map((member, index) => (
                <motion.div
                  key={member.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="p-6 rounded-2xl bg-card border border-border shadow-card text-center"
                >
                  <div className="w-20 h-20 rounded-full gradient-hero flex items-center justify-center mx-auto mb-4 text-primary-foreground text-xl font-semibold">
                    {member.name.split(" ").slice(1, 3).map(n => n[0]).join("")}
                  </div>
                  <h3 className="font-semibold text-foreground mb-1">{member.name}</h3>
                  <p className="text-sm text-primary mb-1">{member.role}</p>
                  <p className="text-xs text-muted-foreground">{member.specialty}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20">
          <div className="container mx-auto px-4 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl font-bold text-foreground mb-4">
                Ready to Start Your Journey?
              </h2>
              <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                Join thousands who've found support and healing through MindSpace.
              </p>
              <Link to="/auth?mode=signup">
                <Button variant="hero" size="xl">
                  Get Started Today
                </Button>
              </Link>
            </motion.div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
