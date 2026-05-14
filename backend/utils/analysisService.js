/**
 * Mock AI Analysis Service for Crop Disease Detection
 */

const analyzeImage = async (imagePath) => {
  // In a real application, this would call a machine learning model
  // (e.g., TensorFlow, Gemini API, or a specialized Agro-AI)
  
  // Simulating analysis delay
  await new Promise(resolve => setTimeout(resolve, 2000));

  const diseases = [
    {
      name: "Healthy",
      virusDetected: false,
      confidence: 0.98,
      suggestion: "Your crop is healthy! Keep up the good work."
    },
    {
      name: "Tomato Mosaic Virus",
      virusDetected: true,
      confidence: 0.85,
      suggestion: "Detected Mosaic patterns. Remove infected plants immediately and avoid touching healthy plants after handling infected ones. Use neem oil as a preventive measure."
    },
    {
      name: "Wheat Rust",
      virusDetected: true,
      confidence: 0.92,
      suggestion: "Rust detected on leaves. Apply fungicides containing tebuconazole or propiconazole. Ensure proper spacing for ventilation."
    },
    {
      name: "Bacterial Blight",
      virusDetected: true,
      confidence: 0.88,
      suggestion: "Blight spots observed. Avoid overhead irrigation. Use copper-based bactericides and ensure the field has good drainage."
    }
  ];

  // Randomly pick a result for simulation, or detect based on keywords in "filename" if possible
  // For now, let's make it 30% chance of a virus detection for demo purposes
  const isHealthy = Math.random() > 0.3;
  if (isHealthy) {
    return diseases[0];
  } else {
    const randomIndex = Math.floor(Math.random() * (diseases.length - 1)) + 1;
    return diseases[randomIndex];
  }
};

module.exports = { analyzeImage };
