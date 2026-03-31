import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Content from "../models/Content.js";

dotenv.config();

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/mindful-connect";

// 10 diverse blog posts for mental wellness with cover images
const blogPosts = [
  {
    title: "Understanding Anxiety: Signs, Symptoms, and Coping Strategies",
    content: `Anxiety is one of the most common mental health challenges people face today. While everyone experiences anxiety occasionally, persistent anxiety that interferes with daily life may indicate an anxiety disorder.

**Common Signs and Symptoms:**
- Persistent worry or fear
- Racing thoughts
- Difficulty concentrating
- Sleep disturbances
- Physical symptoms like rapid heartbeat, sweating, or trembling

**Effective Coping Strategies:**

1. **Deep Breathing Exercises**
   Practice the 4-7-8 technique: Inhale for 4 seconds, hold for 7 seconds, exhale for 8 seconds. This activates your parasympathetic nervous system and calms your body's stress response.

2. **Mindfulness Meditation**
   Spend 10-15 minutes daily focusing on the present moment. Apps like Headspace or Calm can guide you through beginner-friendly sessions.

3. **Regular Exercise**
   Physical activity releases endorphins and reduces stress hormones. Even a 30-minute walk can significantly improve your mood.

4. **Limit Caffeine and Alcohol**
   These substances can worsen anxiety symptoms. Consider reducing or eliminating them from your diet.

5. **Talk to a Professional**
   If anxiety is significantly impacting your life, consider speaking with a therapist. They can provide personalized strategies and, if needed, medication options.

Remember, seeking help is a sign of strength, not weakness. You don't have to face anxiety alone.`,
    excerpt:
      "Learn about the signs of anxiety and effective coping strategies to manage daily stress.",
    category: "Anxiety",
    tags: ["anxiety", "mental health", "coping strategies", "wellness"],
    coverImage:
      "https://images.unsplash.com/photo-1493836512294-502baa1986e2?w=800&q=80",
  },
  {
    title: "The Power of Mindfulness: Living in the Present Moment",
    content: `Mindfulness is the practice of being fully present and engaged in the current moment, without judgment. Research has shown that regular mindfulness practice can reduce stress, improve focus, and enhance emotional well-being.

**What is Mindfulness?**

Mindfulness is about paying attention to:
- Your breath
- Physical sensations in your body
- Your thoughts and emotions
- The world around you

**Benefits of Mindfulness:**

1. **Reduces Stress**
   Mindfulness helps activate the body's relaxation response, lowering cortisol levels.

2. **Improves Focus**
   Regular practice strengthens your ability to concentrate on tasks.

3. **Emotional Regulation**
   You learn to observe emotions without reacting impulsively.

4. **Better Sleep**
   Mindfulness can help calm racing thoughts that keep you awake.

**Getting Started:**

Begin with just 5 minutes daily. Find a quiet spot, sit comfortably, and focus on your breath. When your mind wanders, gently bring it back to your breathing. Gradually increase the duration as you become more comfortable with the practice.

Consider trying:
- Body scan meditations
- Walking meditation
- Mindful eating exercises
- Gratitude journaling

The journey of mindfulness is personal and unique. There's no "perfect" way to practice – what matters is consistency and patience with yourself.`,
    excerpt:
      "Discover how mindfulness can transform your daily life through the power of present-moment awareness.",
    category: "Mindfulness",
    tags: ["mindfulness", "meditation", "present moment", "mental wellness"],
    coverImage:
      "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&q=80",
  },
  {
    title:
      "Building Healthy Relationships: Communication Tips for Stronger Connections",
    content: `Healthy relationships are fundamental to our mental well-being. Whether it's with family, friends, or romantic partners, effective communication is the foundation of strong, lasting connections.

**The Basics of Healthy Communication:**

1. **Active Listening**
   - Give your full attention when someone is speaking
   - Maintain eye contact
   - Avoid interrupting
   - Reflect back what you heard to ensure understanding

2. **Using "I" Statements**
   Instead of saying "You never listen to me," try "I feel unheard when..."

3. **Express Needs Clearly**
   Be specific about what you need. Vague requests lead to misunderstandings.

4. **Practice Empathy**
   Try to understand the other person's perspective, even if you disagree.

**Setting Boundaries:**

Healthy relationships require clear boundaries. This means:
- Knowing your limits
- Communicating them respectfully
- Respecting others' boundaries in return

**Managing Conflicts:**

Disagreements are normal in any relationship. The key is how you handle them:
- Stay calm and avoid raising your voice
- Focus on the issue, not the person
- Take breaks if emotions run high
- Work toward solutions together

**Warning Signs of Unhealthy Relationships:**
- Constant criticism or belittling
- Controlling behavior
- Lack of support
- Physical or emotional abuse

Remember, healthy relationships take work from both parties. It's normal to seek help from a couples therapist or relationship counselor when challenges arise.`,
    excerpt:
      "Master the art of communication and build stronger, healthier relationships with these essential tips.",
    category: "Relationships",
    tags: ["relationships", "communication", "boundaries", "mental health"],
    coverImage:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=80",
  },
  {
    title: "Overcoming Depression: Pathways to Healing and Hope",
    content: `Depression is more than just feeling sad – it's a serious mental health condition that affects how you think, feel, and handle daily activities. Understanding depression is the first step toward recovery.

**Understanding Depression:**

Depression manifests differently for everyone, but common symptoms include:
- Persistent feelings of sadness or emptiness
- Loss of interest in activities once enjoyed
- Changes in appetite or weight
- Sleep disturbances (insomnia or oversleeping)
- Fatigue and loss of energy
- Feelings of worthlessness or excessive guilt
- Difficulty concentrating
- Thoughts of death or suicide

**Steps Toward Healing:**

1. **Seek Professional Help**
   - Talk to your doctor or a mental health professional
   - Therapy (CBT, interpersonal therapy) is highly effective
   - Medication may be recommended in some cases

2. **Build a Support System**
   - Connect with understanding friends or family
   - Join a support group
   - Don't isolate yourself

3. **Self-Care Strategies**
   - Regular physical activity
   - Maintaining routines
   - Healthy eating
   - Adequate sleep

4. **Challenge Negative Thoughts**
   - Cognitive-behavioral techniques
   - Keep a thought journal
   - Question negative beliefs

5. **Set Small Goals**
   - Break tasks into manageable steps
   - Celebrate small victories
   - Be patient with yourself

**Crisis Resources:**

If you're having thoughts of suicide, please reach out:
- National Suicide Prevention Lifeline: 988
- Crisis Text Line: Text HOME to 741741

Recovery is possible. With proper treatment and support, people with depression can lead fulfilling lives.`,
    excerpt:
      "A comprehensive guide to understanding depression and finding your path to healing and hope.",
    category: "Depression",
    tags: ["depression", "mental health", "therapy", "self-care"],
    coverImage:
      "https://images.unsplash.com/photo-1493836512294-502baa1986e2?w=800&q=80",
  },
  {
    title: "Stress Management: Practical Techniques for a Balanced Life",
    content: `In today's fast-paced world, stress has become a constant companion for many. While some stress can be beneficial (helping us meet deadlines or avoid danger), chronic stress takes a toll on both our mental and physical health.

**Understanding Stress:**

Stress triggers your body's "fight or flight" response, releasing hormones like cortisol and adrenaline. While this response is useful in short bursts, prolonged activation leads to:
- Anxiety and depression
- Heart problems
- Digestive issues
- Sleep problems
- Weakened immune system

**Effective Stress Management Techniques:**

1. **Time Management**
   - Prioritize tasks
   - Break large projects into smaller steps
   - Learn to say no
   - Use calendars and to-do lists

2. **Relaxation Techniques**
   - Progressive muscle relaxation
   - Guided imagery
   - Aromatherapy
   - Warm baths

3. **Physical Activity**
   - Even short walks help
   - Yoga combines movement with breathing
   - Dance as a form of exercise

4. **Social Connection**
   - Spend time with supportive people
   - Talk about your stresses
   - Join community groups

5. **Lifestyle Changes**
   - Limit screen time
   - Practice good sleep hygiene
   - Reduce caffeine intake
   - Set boundaries with work

**Building Resilience:**

The goal isn't to eliminate stress entirely but to build resilience:
- Maintain perspective
- Practice gratitude
- Develop problem-solving skills
- Nurture your spiritual side

Remember, managing stress is an ongoing process. What works varies from person to person. Be patient as you discover what strategies work best for you.`,
    excerpt:
      "Learn practical techniques to manage stress and create a more balanced, peaceful life.",
    category: "Tips",
    tags: ["stress", "stress management", "wellness", "balance"],
    coverImage:
      "https://images.unsplash.com/photo-1499209974431-9dddcece7f88?w=800&q=80",
  },
  {
    title: "Sleep and Mental Health: The Vital Connection",
    content: `Sleep and mental health are closely intertwined. Poor sleep can contribute to mental health problems, while mental health conditions can disrupt sleep. Understanding this connection is essential for overall well-being.

**The Sleep-Mental Health Connection:**

During sleep, your brain:
- Processes emotional experiences
- Consolidates memories
- Clears toxins
- Regulates mood hormones

When you don't get enough quality sleep, these processes are disrupted, potentially leading to:
- Increased anxiety
- Depressed mood
- Difficulty concentrating
- Poor emotional regulation

**Common Sleep Disorders:**

1. **Insomnia**
   - Difficulty falling or staying asleep
   - Often linked to anxiety and depression

2. **Sleep Apnea**
   - Breathing repeatedly stops during sleep
   - Can worsen mental health symptoms

3. **Restless Leg Syndrome**
   - Uncomfortable sensations in legs
   - Disrupts ability to fall asleep

**Tips for Better Sleep:**

1. **Maintain a Sleep Schedule**
   - Go to bed and wake up at the same time daily
   - Even on weekends

2. **Create a Sleep-Friendly Environment**
   - Keep bedroom cool, dark, and quiet
   - Reserve bed for sleep only

3. **Develop a Bedtime Routine**
   - Wind down 30-60 minutes before bed
   - Avoid screens before sleep
   - Try relaxing activities like reading

4. **Watch What You Consume**
   - Limit caffeine, especially afternoon
   - Avoid alcohol before bed
   - Don't eat heavy meals late

5. **Get Moving**
   - Regular exercise improves sleep
   - Avoid vigorous exercise close to bedtime

**When to Seek Help:**

If sleep problems persist for more than a few weeks and affect your daily life, consult a healthcare provider. A sleep study may be recommended to identify underlying issues.`,
    excerpt:
      "Discover the crucial link between sleep and mental health, and learn how to improve both.",
    category: "Wellness",
    tags: ["sleep", "mental health", "wellness", "insomnia"],
    coverImage:
      "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=800&q=80",
  },
  {
    title: "Self-Care Essentials: Nurturing Your Mind, Body, and Spirit",
    content: `Self-care isn't selfish – it's essential. Taking care of yourself enables you to take care of others more effectively. Yet many people neglect their own needs while focusing on responsibilities to work, family, and others.

**What is Self-Care?**

Self-care is any activity that promotes physical, mental, or emotional well-being. It includes:
- Physical care (exercise, nutrition, sleep)
- Emotional care (processing feelings, seeking support)
- Mental care (learning, problem-solving)
- Spiritual care (meaning, purpose, connection)

**Types of Self-Care:**

1. **Physical Self-Care**
   - Regular exercise
   - Nutritious eating
   - Adequate sleep
   - Medical check-ups
   - Personal hygiene

2. **Emotional Self-Care**
   - Acknowledging feelings
   - Journaling
   - Spending time with supportive people
   - Enjoying hobbies
   - Saying no to excess demands

3. **Mental Self-Care**
   - Learning new skills
   - Reading books
   - Solving puzzles
   - Setting goals
   - Limiting negative media

4. **Social Self-Care**
   - Nurturing relationships
   - Setting boundaries
   - Spending time alone when needed
   - Building community connections

5. **Spiritual Self-Care**
   - Meditation or prayer
   - Time in nature
   - Connecting with values
   - Reflection and journaling

**Building a Self-Care Routine:**

Start small:
- Choose one self-care activity to do daily
- Schedule it like any other appointment
- Be consistent for 21 days to form a habit
- Gradually add more activities

**Common Barriers and Solutions:**

- "I don't have time" → Start with 5-10 minutes
- "It feels selfish" → Reframe as necessary maintenance
- "I don't know what to do" → Experiment with different activities
- "I feel guilty" → Remember you can't pour from an empty cup

Make self-care a priority – your well-being depends on it.`,
    excerpt:
      "Learn why self-care is essential and discover practical ways to nurture your whole self.",
    category: "Wellness",
    tags: ["self-care", "wellness", "mental health", "personal growth"],
    coverImage:
      "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&q=80",
  },
  {
    title: "Understanding Burnout: Recognition and Recovery",
    content: `Burnout is a state of emotional, physical, and mental exhaustion caused by prolonged stress. It occurs when you feel overwhelmed, emotionally drained, and unable to meet constant demands.

**Recognizing Burnout:**

Burnout often develops gradually. Watch for these signs:

**Emotional Signs:**
- Feeling helplessness or hopelessness
- Increased irritability or anger
- Sense of failure or self-doubt
- Feeling detached or cynical

**Physical Signs:**
- Chronic fatigue
- Insomnia or oversleeping
- Frequent headaches or muscle pain
- Changes in appetite

**Behavioral Signs:**
- Procrastination
- Withdrawal from responsibilities
- Using substances to cope
- Taking out frustrations on others

**Causes of Burnout:**

1. **Work-Related Factors**
   - Unrealistic deadlines
   - Lack of control
   - Poor work-life balance
   - Unclear expectations
   - Lack of support

2. **Lifestyle Factors**
   - Working too much
   - Taking on too many responsibilities
   - Not enough sleep
   - Poor diet

3. **Personality Traits**
   - Perfectionism
   - High-achieving personality
   - Need to please others

**Recovery Strategies:**

1. **Take Time Off**
   - Use vacation days
   - Take mental health days
   - Unplug from work

2. **Set Boundaries**
   - Learn to say no
   - Create work-life boundaries
   - Protect personal time

3. **Seek Support**
   - Talk to trusted friends
   - Consider therapy
   - Connect with others who've been through it

4. **Make Lifestyle Changes**
   - Exercise regularly
   - Prioritize sleep
   - Eat nutritiously

5. **Reevaluate Your Situation**
   - Is this job right for you?
   - What changes can you make?
   - What matters most in life?

**Prevention:**

Build habits that protect against burnout:
- Maintain work-life balance
- Stay connected
- Practice stress management
- Celebrate achievements
- Take regular breaks

Remember, burnout won't resolve on its own. Taking action is essential for your health and happiness.`,
    excerpt:
      "Learn to recognize the signs of burnout and discover effective strategies for recovery and prevention.",
    category: "Wellness",
    tags: ["burnout", "stress", "work-life balance", "mental health"],
    coverImage:
      "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=800&q=80",
  },
  {
    title: "The Journey of Grief: Healing After Loss",
    content: `Grief is a natural response to loss, but it's also one of life's most challenging experiences. Whether you've lost a loved one, a relationship, a job, or any significant part of your life, understanding grief can help you navigate this difficult journey.

**Understanding Grief:**

Grief affects us emotionally, physically, cognitively, and spiritually. There's no "right" way to grieve – everyone experiences it differently.

**Common Emotions:**
- Sadness and depression
- Anger and frustration
- Guilt and regret
- Fear and anxiety
- Loneliness and isolation
- Relief (especially if the loss involved suffering)

**The Stages of Grief:**

While famously associated with death, Kübler-Ross's stages can apply to any loss:
1. Denial – "This can't be happening"
2. Anger – "Why is this happening to me?"
3. Bargaining – "If only I had..."
4. Depression – Overwhelming sadness
5. Acceptance – Finding a way to move forward

These stages aren't linear – you may move back and forth between them.

**Coping Strategies:**

1. **Allow Yourself to Grieve**
   - Don't suppress feelings
   - Cry if you need to
   - Express emotions through art or writing

2. **Take Care of Physical Needs**
   - Eat even when you don't feel like it
   - Try to maintain sleep patterns
   - Gentle exercise can help

3. **Seek Support**
   - Lean on family and friends
   - Join a support group
   - Consider grief counseling

4. **Create Rituals**
   - Memorial services
   - Lighting candles
   - Creating memory books

5. **Be Patient with Yourself**
   - Grief takes time
   - There's no timeline
   - Anniversaries may be hard

**When to Seek Help:**

Consider professional help if you:
- Can't function in daily life
- Have thoughts of self-harm
- Experience prolonged depression
- Use substances to cope
- Feel stuck in grief long-term

**Finding Meaning:**

Many find healing by:
- Honoring the person's memory
- Finding ways to carry on their legacy
- Helping others in similar situations
- Developing new routines and identities

Grief is the price of love. While it never fully goes away, with time and support, it becomes manageable, and you can find joy and meaning again.`,
    excerpt:
      "Navigate the difficult journey of grief with understanding, coping strategies, and hope for healing.",
    category: "Wellness",
    tags: ["grief", "loss", "healing", "mental health"],
    coverImage:
      "https://images.unsplash.com/photo-1516534775068-ba3e7458af70?w=800&q=80",
  },
  {
    title: "Building Self-Esteem: A Guide to Loving Yourself",
    content: `Self-esteem refers to your overall sense of self-worth. It affects how you view yourself, make choices, and handle challenges. Low self-esteem can hold you back from living a fulfilling life, but the good news is that self-esteem can be developed and strengthened.

**Understanding Self-Esteem:**

Healthy self-esteem means:
- Accepting yourself, including weaknesses
- Believing you deserve happiness and success
- Having confidence in your abilities
- Not seeking constant approval from others

Low self-esteem often involves:
- Negative self-talk
- Fear of failure or rejection
- Difficulty accepting compliments
- Comparing yourself unfavorably to others
- Perfectionism or fear of making mistakes

**Sources of Self-Esteem:**

Your self-esteem develops from:
- Childhood experiences and upbringing
- Relationships and feedback from others
- Achievements and successes
- How you talk to yourself

**Building Healthier Self-Esteem:**

1. **Challenge Negative Thoughts**
   - Identify negative self-talk
   - Question the evidence
   - Replace with balanced thoughts

2. **Practice Self-Compassion**
   - Treat yourself like a friend
   - Acknowledge that everyone makes mistakes
   - Be gentle with yourself during struggles

3. **Set Realistic Goals**
   - Break large goals into small steps
   - Celebrate progress, not just outcomes
   - Accept that failure is part of learning

4. **Take Care of Your Body**
   - Exercise regularly
   - Eat nutritiously
   - Get adequate sleep
   - Practice good hygiene

5. **Develop Skills and Interests**
   - Learn something new
   - Pursue hobbies you enjoy
   - Build competence in areas that matter to you

6. **Set Healthy Boundaries**
   - Learn to say no
   - Protect your time and energy
   - Associate with people who respect you

7. **Help Others**
   - Volunteer
   - Perform acts of kindness
   - Connect with your community

**Avoiding Self-Esteem Traps:**

- Don't compare yourself to others
- Don't seek validation from external sources
- Don't focus on perfection
- Don't engage in unhealthy coping mechanisms

**When to Seek Help:**

If low self-esteem significantly impacts your life, consider talking to a therapist. Cognitive-behavioral therapy (CBT) is particularly effective for building self-esteem.

Remember, building self-esteem is a journey, not a destination. Be patient and kind to yourself along the way.`,
    excerpt:
      "Develop healthy self-esteem with practical strategies for self-acceptance and personal growth.",
    category: "Wellness",
    tags: ["self-esteem", "self-worth", "personal growth", "mental health"],
    coverImage:
      "https://images.unsplash.com/photo-1499728603263-13726abce5fd?w=800&q=80",
  },
];

async function seedContent() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB");

    // Find or create an admin user
    let admin = await User.findOne({ role: "admin" });

    if (!admin) {
      console.log("No admin user found. Creating one...");
      const hashedPassword = await bcrypt.hash("admin123", 10);
      admin = await User.create({
        email: "admin@mindspace.com",
        password: hashedPassword,
        fullName: "MindSpace Admin",
        role: "admin",
      });
      console.log("Admin user created");
    }

    // Clear existing published content
    await Content.deleteMany({ status: "published" });
    console.log("Cleared existing published content");

    // Create blog posts
    const contentPromises = blogPosts.map((post) =>
      Content.create({
        ...post,
        authorId: admin._id,
        authorName: admin.fullName,
        status: "published",
        views: Math.floor(Math.random() * 100),
        createdAt: new Date(
          Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000,
        ),
      }),
    );

    await Promise.all(contentPromises);
    console.log("Created 10 blog posts with cover images successfully!");
  } catch (error) {
    console.error("Error seeding content:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }
}

seedContent();
