import React from "react";
import {
    Box,
    Container,
    Typography,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Paper,
    Divider,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafety";

const FAQ = () => {
    const faqData = [
        {
            category: "Workouts",
            icon: <FitnessCenterIcon sx={{ mr: 1, color: "primary.main" }} />,
            questions: [
                {
                    q: "How many times a week should I workout?",
                    a: "For general fitness, 3-5 days per week is recommended. This allows for adequate training volume while ensuring your body has enough time to recover and adapt.",
                },
                {
                    q: "What is the best time to exercise for weight loss?",
                    a: "The 'best' time is whenever you can be most consistent. However, some studies suggest that morning workouts (especially on an empty stomach) can slightly increase fat oxidation, but consistency matters more than timing.",
                },
                {
                    q: "Should I do cardio or weights first?",
                    a: "If your goal is building strength or muscle, do weights first when your energy levels are highest. If your primary goal is cardiovascular endurance, do cardio first.",
                },
                {
                    q: "How can I prevent injuries during my workouts?",
                    a: "Proper warm-up, focus on correct form over heavy weights, and gradual progression are key. Also, don't skip mobility work and stretching.",
                },
                {
                    q: "What are the benefits of HIIT?",
                    a: "High-Intensity Interval Training (HIIT) is efficient for burning calories, improving cardiovascular health, and boosting metabolic rate for hours after the workout.",
                },
            ],
        },
        {
            category: "Diet & Nutrition",
            icon: <RestaurantIcon sx={{ mr: 1, color: "secondary.main" }} />,
            questions: [
                {
                    q: "How much protein do I actually need?",
                    a: "A general guideline is 1.6 to 2.2 grams of protein per kilogram of body weight if you are active and looking to build or maintain muscle.",
                },
                {
                    q: "Are carbs bad for weight loss?",
                    a: "No, carbs are your body’s primary energy source. Weight loss depends on a caloric deficit. Focus on complex carbohydrates like whole grains, fruits, and vegetables.",
                },
                {
                    q: "Should I take supplements?",
                    a: "Supplements should supplement a good diet, not replace it. Whey protein, creatine, and multi-vitamins can be helpful, but consult with a professional before starting a new regimen.",
                },
                {
                    q: "Is intermittent fasting effective for fat loss?",
                    a: "It can be effective as a tool for calorie control, but it's not superior to traditional dieting if calories and protein are kept the same.",
                },
                {
                    q: "How important is hydration for performance?",
                    a: "Critical. Even slight dehydration (1-2% of body weight loss) can significantly decrease strength, power, and cognitive function.",
                },
            ],
        },
        {
            category: "Health & Recovery",
            icon: <HealthAndSafetyIcon sx={{ mr: 1, color: "error.main" }} />,
            questions: [
                {
                    q: "How much sleep do I need for recovery?",
                    a: "7-9 hours of quality sleep is crucial for muscle repair, hormonal balance, and overall mental and physical performance.",
                },
                {
                    q: "How do I know if I'm overtraining?",
                    a: "Signs of overtraining include persistent fatigue, decreased performance, irritability, sleep disturbances, and recurring injuries. Listen to your body and take rest days.",
                },
                {
                    q: "How much water should I drink daily?",
                    a: "Aim for 3-4 liters per day, or more if you are exercising intensely or in a hot environment. Dehydration significantly impairs performance.",
                },
                {
                    q: "Can I workout if I'm still sore from the last session?",
                    a: "Yes, but focus on active recovery or work a different muscle group. Severe soreness might indicate you need more rest or lighter activity.",
                },
                {
                    q: "Why is rest just as important as the workout itself?",
                    a: "Muscle growth and strength gains happen during rest, not during the workout. This is when your body repairs tissue and replenishes energy stores.",
                },
            ],
        },
    ];

    return (
        <Box sx={{ bgcolor: "#F8F9FA", minHeight: "100vh", py: 8 }}>
            <Container maxWidth="md">
                <Paper elevation={0} sx={{ p: 4, borderRadius: 4, mb: 4, textAlign: "center", bgcolor: "transparent" }}>
                    <Typography variant="h3" fontWeight="800" gutterBottom sx={{ letterSpacing: "-1px" }}>
                        Frequently Asked Questions
                    </Typography>
                    <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
                        Everything you need to know about your fitness journey.
                    </Typography>
                </Paper>

                {faqData.map((section, idx) => (
                    <Box key={idx} sx={{ mb: 6 }}>
                        <Box display="flex" alignItems="center" mb={3}>
                            {section.icon}
                            <Typography variant="h5" fontWeight="700">
                                {section.category}
                            </Typography>
                        </Box>
                        <Box sx={{ "& .MuiAccordion-root": { borderRadius: "12px", mb: 2, "&:before": { display: "none" }, boxShadow: "0 2px 10px rgba(0,0,0,0.05)" } }}>
                            {section.questions.map((item, qIdx) => (
                                <Accordion key={qIdx} disableGutters>
                                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                        <Typography fontWeight="600">{item.q}</Typography>
                                    </AccordionSummary>
                                    <AccordionDetails>
                                        <Typography color="text.secondary" lineHeight={1.7}>
                                            {item.a}
                                        </Typography>
                                    </AccordionDetails>
                                </Accordion>
                            ))}
                        </Box>
                    </Box>
                ))}
            </Container>
        </Box>
    );
};

export default FAQ;
