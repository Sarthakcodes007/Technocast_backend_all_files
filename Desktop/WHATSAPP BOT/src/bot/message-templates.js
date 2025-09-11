class MessageTemplates {
  static getWelcomeMessage() {
    return {
      english: "🌾 Welcome to Krivayu AI Bot! 🌾\n\nPlease select your preferred language:\n\n1️⃣ English\n2️⃣ हिंदी (Hindi)\n3️⃣ ਪੰਜਾਬੀ (Punjabi)\n\nReply with 1, 2, or 3",
      hindi: "🌾 कृवायु AI बॉट में आपका स्वागत है! 🌾\n\nकृपया अपनी पसंदीदा भाषा चुनें:\n\n1️⃣ English\n2️⃣ हिंदी (Hindi)\n3️⃣ ਪੰਜਾਬੀ (Punjabi)\n\n1, 2, या 3 के साथ उत्तर दें"
    };
  }

  static getLanguageConfirmation(language) {
    const messages = {
      english: "✅ Language set to English\n\nPlease choose a service:\n\n🌱 1. General Agriculture Questions\n🚁 2. Drone Services Request\n\nReply with 1 or 2",
      hindi: "✅ भाषा हिंदी में सेट की गई\n\nकृपया एक सेवा चुनें:\n\n🌱 1. सामान्य कृषि प्रश्न\n🚁 2. ड्रोन सेवा अनुरोध\n\n1 या 2 के साथ उत्तर दें",
      punjabi: "✅ ਭਾਸ਼ਾ ਪੰਜਾਬੀ ਵਿੱਚ ਸੈੱਟ ਕੀਤੀ ਗਈ\n\nਕਿਰਪਾ ਕਰਕੇ ਇੱਕ ਸੇਵਾ ਚੁਣੋ:\n\n🌱 1. ਆਮ ਖੇਤੀਬਾੜੀ ਸਵਾਲ\n🚁 2. ਡਰੋਨ ਸੇਵਾ ਬੇਨਤੀ\n\n1 ਜਾਂ 2 ਨਾਲ ਜਵਾਬ ਦਿਓ"
    };
    return messages[language];
  }

  static getServiceConfirmation(service, language) {
    const messages = {
      agriculture: {
        english: "🌱 Great! You've selected General Agriculture Questions.\n\nI'm here to help with all your farming queries. Ask me anything about crops, soil, pest management, irrigation, or any other agricultural topic!",
        hindi: "🌱 बहुत बढ़िया! आपने सामान्य कृषि प्रश्न चुना है।\n\nमैं आपके सभी खेती के सवालों में मदद के लिए यहाँ हूँ। फसलों, मिट्टी, कीट प्रबंधन, सिंचाई, या किसी भी अन्य कृषि विषय के बारे में मुझसे कुछ भी पूछें!",
        punjabi: "🌱 ਬਹੁਤ ਵਧੀਆ! ਤੁਸੀਂ ਆਮ ਖੇਤੀਬਾੜੀ ਸਵਾਲ ਚੁਣੇ ਹਨ।\n\nਮੈਂ ਤੁਹਾਡੇ ਸਾਰੇ ਖੇਤੀ ਦੇ ਸਵਾਲਾਂ ਵਿੱਚ ਮਦਦ ਲਈ ਇੱਥੇ ਹਾਂ। ਫਸਲਾਂ, ਮਿੱਟੀ, ਕੀੜੇ-ਮਕੌੜਿਆਂ ਦੇ ਪ੍ਰਬੰਧਨ, ਸਿੰਚਾਈ, ਜਾਂ ਕਿਸੇ ਵੀ ਹੋਰ ਖੇਤੀਬਾੜੀ ਵਿਸ਼ੇ ਬਾਰੇ ਮੈਨੂੰ ਕੁਝ ਵੀ ਪੁੱਛੋ!"
      },
      drone: {
        english: "🚁 Excellent! You've selected Drone Services Request.\n\nTo process your drone service request, I need some information from you. Let's start:\n\n📝 Please provide your Name:",
        hindi: "🚁 उत्कृष्ट! आपने ड्रोन सेवा अनुरोध चुना है।\n\nआपके ड्रोन सेवा अनुरोध को संसाधित करने के लिए, मुझे आपसे कुछ जानकारी चाहिए। चलिए शुरू करते हैं:\n\n📝 कृपया अपना नाम बताएं:",
        punjabi: "🚁 ਸ਼ਾਨਦਾਰ! ਤੁਸੀਂ ਡਰੋਨ ਸੇਵਾ ਬੇਨਤੀ ਚੁਣੀ ਹੈ।\n\nਤੁਹਾਡੀ ਡਰੋਨ ਸੇਵਾ ਬੇਨਤੀ ਨੂੰ ਪ੍ਰੋਸੈਸ ਕਰਨ ਲਈ, ਮੈਨੂੰ ਤੁਹਾਡੇ ਤੋਂ ਕੁਝ ਜਾਣਕਾਰੀ ਚਾਹੀਦੀ ਹੈ। ਚਲੋ ਸ਼ੁਰੂ ਕਰਦੇ ਹਾਂ:\n\n📝 ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਨਾਮ ਦਿਓ:"
      }
    };
    return messages[service][language];
  }

  static getDroneServicePrompts(field, language) {
    const prompts = {
      mobile: {
        english: "📱 Thank you! Now please provide your Mobile Number:",
        hindi: "📱 धन्यवाद! अब कृपया अपना मोबाइल नंबर बताएं:",
        punjabi: "📱 ਧੰਨਵਾਦ! ਹੁਣ ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਮੋਬਾਈਲ ਨੰਬਰ ਦਿਓ:"
      },
      farmSize: {
        english: "🏞️ Great! Now please tell me your Farm Size (in acres or hectares):",
        hindi: "🏞️ बहुत बढ़िया! अब कृपया अपने खेत का आकार बताएं (एकड़ या हेक्टेयर में):",
        punjabi: "🏞️ ਬਹੁਤ ਵਧੀਆ! ਹੁਣ ਕਿਰਪਾ ਕਰਕੇ ਆਪਣੇ ਖੇਤ ਦਾ ਆਕਾਰ ਦੱਸੋ (ਏਕੜ ਜਾਂ ਹੈਕਟੇਅਰ ਵਿੱਚ):"
      },
      crop: {
        english: "🌾 Perfect! Now please tell me what Crop you have sown:",
        hindi: "🌾 बिल्कुल सही! अब कृपया बताएं कि आपने कौन सी फसल बोई है:",
        punjabi: "🌾 ਸੰਪੂਰਨ! ਹੁਣ ਕਿਰਪਾ ਕਰਕੇ ਦੱਸੋ ਕਿ ਤੁਸੀਂ ਕਿਹੜੀ ਫਸਲ ਬੀਜੀ ਹੈ:"
      },
      photo: {
        english: "📸 Excellent! Finally, please send a Photo of your crop so we can better assess your needs:",
        hindi: "📸 उत्कृष्ट! अंत में, कृपया अपनी फसल की एक तस्वीर भेजें ताकि हम आपकी आवश्यकताओं का बेहतर आकलन कर सकें:",
        punjabi: "📸 ਸ਼ਾਨਦਾਰ! ਅੰਤ ਵਿੱਚ, ਕਿਰਪਾ ਕਰਕੇ ਆਪਣੀ ਫਸਲ ਦੀ ਇੱਕ ਤਸਵੀਰ ਭੇਜੋ ਤਾਂ ਜੋ ਅਸੀਂ ਤੁਹਾਡੀਆਂ ਲੋੜਾਂ ਦਾ ਬਿਹਤਰ ਮੁਲਾਂਕਣ ਕਰ ਸਕੀਏ:"
      }
    };
    return prompts[field][language];
  }

  static getDroneServiceComplete(data, language) {
    const messages = {
      english: `✅ Thank you! Your drone service request has been submitted successfully.\n\n📋 **Request Summary:**\n👤 Name: ${data.name}\n📱 Mobile: ${data.mobile}\n🏞️ Farm Size: ${data.farmSize}\n🌾 Crop: ${data.crop}\n📸 Photo: Received\n\n🚁 Our team will review your request and contact you soon to schedule the drone service.\n\nThank you for choosing Krivayu AI Bot!`,
      hindi: `✅ धन्यवाद! आपका ड्रोन सेवा अनुरोध सफलतापूर्वक जमा हो गया है।\n\n📋 **अनुरोध सारांश:**\n👤 नाम: ${data.name}\n📱 मोबाइल: ${data.mobile}\n🏞️ खेत का आकार: ${data.farmSize}\n🌾 फसल: ${data.crop}\n📸 तस्वीर: प्राप्त\n\n🚁 हमारी टीम आपके अनुरोध की समीक्षा करेगी और ड्रोन सेवा को शेड्यूल करने के लिए जल्द ही आपसे संपर्क करेगी।\n\nकृवायु AI बॉट चुनने के लिए धन्यवाद!`,
      punjabi: `✅ ਧੰਨਵਾਦ! ਤੁਹਾਡੀ ਡਰੋਨ ਸੇਵਾ ਬੇਨਤੀ ਸਫਲਤਾਪੂਰਵਕ ਜਮ੍ਹਾਂ ਹੋ ਗਈ ਹੈ।\n\n📋 **ਬੇਨਤੀ ਸਾਰਾਂਸ਼:**\n👤 ਨਾਮ: ${data.name}\n📱 ਮੋਬਾਈਲ: ${data.mobile}\n🏞️ ਖੇਤ ਦਾ ਆਕਾਰ: ${data.farmSize}\n🌾 ਫਸਲ: ${data.crop}\n📸 ਤਸਵੀਰ: ਪ੍ਰਾਪਤ\n\n🚁 ਸਾਡੀ ਟੀਮ ਤੁਹਾਡੀ ਬੇਨਤੀ ਦੀ ਸਮੀਖਿਆ ਕਰੇਗੀ ਅਤੇ ਡਰੋਨ ਸੇਵਾ ਨੂੰ ਸ਼ੈਡਿਊਲ ਕਰਨ ਲਈ ਜਲਦੀ ਹੀ ਤੁਹਾਡੇ ਨਾਲ ਸੰਪਰਕ ਕਰੇਗੀ।\n\nਕ੍ਰਿਵਾਯੁ AI ਬੋਟ ਚੁਣਨ ਲਈ ਧੰਨਵਾਦ!`
    };
    return messages[language];
  }

  static getInvalidInput(language) {
    const messages = {
      english: "❌ Invalid input. Please reply with the correct option number.",
      hindi: "❌ अमान्य इनपुट। कृपया सही विकल्प संख्या के साथ उत्तर दें।",
      punjabi: "❌ ਗਲਤ ਇਨਪੁੱਟ। ਕਿਰਪਾ ਕਰਕੇ ਸਹੀ ਵਿਕਲਪ ਨੰਬਰ ਨਾਲ ਜਵਾਬ ਦਿਓ।"
    };
    return messages[language];
  }

  static getErrorMessage(language) {
    const messages = {
      english: "❌ Sorry, something went wrong. Please try again or type 'help' for assistance.",
      hindi: "❌ क्षमा करें, कुछ गलत हुआ। कृपया पुनः प्रयास करें या सहायता के लिए 'help' टाइप करें।",
      punjabi: "❌ ਮਾਫ਼ ਕਰਨਾ, ਕੁਝ ਗਲਤ ਹੋਇਆ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ ਜਾਂ ਸਹਾਇਤਾ ਲਈ 'help' ਟਾਈਪ ਕਰੋ।"
    };
    return messages[language];
  }

  static getHelpMessage(language) {
    const messages = {
      english: "🆘 **Krivayu AI Bot Help**\n\n🔄 To restart: Type 'restart' or 'start'\n🌐 To change language: Type 'language'\n🏠 To go to main menu: Type 'menu'\n\n**Available Services:**\n🌱 Agriculture Questions - Get expert farming advice\n🚁 Drone Services - Request agricultural drone services\n\nFor technical support, contact our team.",
      hindi: "🆘 **कृवायु AI बॉट सहायता**\n\n🔄 पुनः आरंभ करने के लिए: 'restart' या 'start' टाइप करें\n🌐 भाषा बदलने के लिए: 'language' टाइप करें\n🏠 मुख्य मेनू पर जाने के लिए: 'menu' टाइप करें\n\n**उपलब्ध सेवाएं:**\n🌱 कृषि प्रश्न - विशेषज्ञ खेती सलाह प्राप्त करें\n🚁 ड्रोन सेवाएं - कृषि ड्रोन सेवाओं का अनुरोध करें\n\nतकनीकी सहायता के लिए, हमारी टीम से संपर्क करें।",
      punjabi: "🆘 **ਕ੍ਰਿਵਾਯੁ AI ਬੋਟ ਸਹਾਇਤਾ**\n\n🔄 ਮੁੜ ਸ਼ੁਰੂ ਕਰਨ ਲਈ: 'restart' ਜਾਂ 'start' ਟਾਈਪ ਕਰੋ\n🌐 ਭਾਸ਼ਾ ਬਦਲਣ ਲਈ: 'language' ਟਾਈਪ ਕਰੋ\n🏠 ਮੁੱਖ ਮੀਨੂ 'ਤੇ ਜਾਣ ਲਈ: 'menu' ਟਾਈਪ ਕਰੋ\n\n**ਉਪਲਬਧ ਸੇਵਾਵਾਂ:**\n🌱 ਖੇਤੀਬਾੜੀ ਸਵਾਲ - ਮਾਹਿਰ ਖੇਤੀ ਸਲਾਹ ਪ੍ਰਾਪਤ ਕਰੋ\n🚁 ਡਰੋਨ ਸੇਵਾਵਾਂ - ਖੇਤੀਬਾੜੀ ਡਰੋਨ ਸੇਵਾਵਾਂ ਦੀ ਬੇਨਤੀ ਕਰੋ\n\nਤਕਨੀਕੀ ਸਹਾਇਤਾ ਲਈ, ਸਾਡੀ ਟੀਮ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।"
    };
    return messages[language];
  }

  static getRestartMessage() {
    return this.getWelcomeMessage().english;
  }
}

module.exports = MessageTemplates;