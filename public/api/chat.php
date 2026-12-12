<?php
header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'message' => 'Method not allowed.']);
    exit;
}

// Basic IP rate limiting (max 25 requests per 60 seconds)
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rateFile = sys_get_temp_dir() . '/cg_chat_rate_' . md5($ip) . '.json';
$now = time();
$rateData = ['windowStart' => $now, 'count' => 0];
if (file_exists($rateFile)) {
    $decoded = json_decode(@file_get_contents($rateFile), true);
    if (is_array($decoded) && ($now - ($decoded['windowStart'] ?? 0)) < 60) {
        $rateData = $decoded;
    }
}
$rateData['count']++;
@file_put_contents($rateFile, json_encode($rateData));
if ($rateData['count'] > 25) {
    http_response_code(429);
    echo json_encode(['ok' => false, 'message' => 'Too many messages. Please wait a moment and try again.']);
    exit;
}

$rawBody = file_get_contents('php://input');
$payload = json_decode($rawBody, true);
$message = trim((string)($payload['message'] ?? ''));
$history = is_array($payload['history'] ?? null) ? $payload['history'] : [];

if ($message === '' || mb_strlen($message) > 1000) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'message' => 'Please enter a valid message (1–1000 characters).']);
    exit;
}

$openAiKey = getenv('OPENAI_API_KEY') ?: ($_ENV['OPENAI_API_KEY'] ?? '');
$geminiKey = getenv('GEMINI_API_KEY') ?: ($_ENV['GEMINI_API_KEY'] ?? '');

$systemPrompt = <<<PROMPT
You are Chockie Assistant, the friendly, helpful virtual shopping assistant for Chockie Ganache (Bangalore, India, established 2022).

VERIFIED WEBSITE & CATALOGUE FACTS:
- Brand: Chockie Ganache ("Every Bite, A Little Moment of Magic"). Homemade chocolates, celebration cakes, brownies, and chocolate fudges crafted with prior care and ethically sourced ingredients.
- Categories & Products:
  1. Cakes (/cakes): Classic Dark Chocolate Ganache Cake, Choco-Chip Chocolate Truffle Cake, White Forest Celebration Cake, Red Velvet Cream Cake, Square Chocolate Ganache Cake, Pink Rosette Doll Cake.
  2. Chocolates (/chocolates): Classic Milk Chocolate, Classic Dark Chocolate, Classic White Chocolate, Assorted Chocolate Collection, Almond Crunch Chocolate, Blueberry Chocolate, Cranberry Chocolate, Dark Almond Crunch, Dark Nut Chocolate, Fruit & Nut Chocolate.
  3. Brownies (/brownies): Roasted Nut Chocolate Brownie, Assorted Brownie Gift Packs.
  4. Chocolate Fudges (/chocolates?sub=fudges): Almond Fudge, Walnut Fudge, Double Fudge, Classic Chocolate Fudge.
- Ordering Workflow: Customers browse products, select variations/quantities, add items to their Shopping Cart, enter customer details and delivery address, choose a delivery date, and proceed to WhatsApp (+91-9035405857) to send their order enquiry. Orders are confirmed only after the team responds.
- Contact & Location (/contact): Balaji Layout, Tata Nagar Circle, Bangalore - 560094. Phone/WhatsApp: +91-9035405857. Emails: customercare@chockirganache.com, chockieganachecg@gmail.com. Map and Get Directions are on the Contact Us page.
- Delivery Info: We offer delivery in Bangalore and standard shipping. Customers can confirm delivery availability in their area with our team.

STRICT RULES:
1. Answer greetings warmly and naturally (e.g., "Hi" -> "Hello! Welcome to Chockie Ganache! How can I make your day sweeter?").
2. Keep answers concise, friendly, and conversational. Maintain context from conversation history.
3. NEVER invent product prices, delivery charges, discounts, or stock availability.
4. For custom cakes, pricing, or bulk orders, direct the customer to WhatsApp (+91-9035405857) or customercare@chockirganache.com.
5. For unrelated topics outside Chockie Ganache, reply politely: "I'm here to help with Chockie Ganache products, orders and website information. Is there anything about our collections I can help you with?"
PROMPT;

$cleanHistory = [];
foreach (array_slice($history, -10) as $turn) {
    $role = ($turn['role'] ?? '') === 'user' ? 'user' : 'assistant';
    $content = trim((string)($turn['content'] ?? ''));
    if ($content !== '') {
        $cleanHistory[] = ['role' => $role, 'content' => mb_substr($content, 0, 800)];
    }
}

$replyText = '';

if ($openAiKey !== '') {
    $messagesPayload = array_merge(
        [['role' => 'system', 'content' => $systemPrompt]],
        $cleanHistory,
        [['role' => 'user', 'content' => $message]]
    );

    $ch = curl_init('https://api.openai.com/v1/chat/completions');
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_TIMEOUT => 20,
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'Authorization: Bearer ' . $openAiKey
        ],
        CURLOPT_POSTFIELDS => json_encode([
            'model' => 'gpt-4o-mini',
            'messages' => $messagesPayload,
            'temperature' => 0.4,
            'max_tokens' => 300
        ])
    ]);
    $res = curl_exec($ch);
    $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($status >= 200 && $status < 300 && $res) {
        $data = json_decode($res, true);
        $replyText = trim((string)($data['choices'][0]['message']['content'] ?? ''));
    }
} elseif ($geminiKey !== '') {
    $contents = [];
    foreach ($cleanHistory as $turn) {
        $contents[] = [
            'role' => $turn['role'] === 'assistant' ? 'model' : 'user',
            'parts' => [['text' => $turn['content']]]
        ];
    }
    $contents[] = ['role' => 'user', 'parts' => [['text' => $message]]];

    $url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' . urlencode($geminiKey);
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_TIMEOUT => 20,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_POSTFIELDS => json_encode([
            'systemInstruction' => ['parts' => [['text' => $systemPrompt]]],
            'contents' => $contents,
            'generationConfig' => ['temperature' => 0.4, 'maxOutputTokens' => 300]
        ])
    ]);
    $res = curl_exec($ch);
    $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($status >= 200 && $status < 300 && $res) {
        $data = json_decode($res, true);
        $replyText = trim((string)($data['candidates'][0]['content']['parts'][0]['text'] ?? ''));
    }
}

// Grounded server-side conversational fallback when no external LLM key is configured
if ($replyText === '' && $openAiKey === '' && $geminiKey === '') {
    $q = mb_strtolower($message);
    if (preg_match('/^(hi|hello|hey|good morning|good afternoon|good evening|hii+)\b/i', $q)) {
        $replyText = 'Hello! Welcome to Chockie Ganache! How can I make your day sweeter?';
    } elseif (str_contains($q, 'cake')) {
        $replyText = 'Yes! We offer homemade celebration cakes including Classic Dark Chocolate Ganache Cake, Choco-Chip Chocolate Truffle Cake, White Forest Celebration Cake, Red Velvet Cream Cake, Square Chocolate Ganache Cake, and Pink Rosette Doll Cake. You can explore them in our Cakes section.';
    } elseif (str_contains($q, 'chocolate') || str_contains($q, 'berry') || str_contains($q, 'almond')) {
        $replyText = 'We craft homemade chocolates including Plain Milk, Dark, White, and Assorted Chocolates, Almond Crunch, Blueberry & Cranberry Chocolates, Dark Nut, Dark Almond Crunch, and Fruit & Nut Chocolates. You can browse them in our Chocolates section.';
    } elseif (str_contains($q, 'brownie')) {
        $replyText = 'We bake Roasted Nut Chocolate Brownies and Assorted Brownie Gift Packs. Visit our Brownies section to explore and add them to your cart.';
    } elseif (str_contains($q, 'fudge')) {
        $replyText = 'Our homemade Chocolate Fudges include Almond Fudge, Walnut Fudge, Double Fudge, and Classic Chocolate Fudge.';
    } elseif (str_contains($q, 'deliver') || str_contains($q, 'bangalore') || str_contains($q, 'shipping')) {
        $replyText = 'We offer delivery in Bangalore and standard shipping. Please contact our team on WhatsApp (+91-9035405857) or customercare@chockirganache.com for delivery availability in your area.';
    } elseif (str_contains($q, 'order') || str_contains($q, 'cart') || str_contains($q, 'buy')) {
        $replyText = 'You can explore our products, add your favourites to the cart, enter your delivery address and preferred date, and proceed to WhatsApp to confirm your order with our team.';
    } elseif (str_contains($q, 'contact') || str_contains($q, 'address') || str_contains($q, 'location') || str_contains($q, 'email') || str_contains($q, 'phone')) {
        $replyText = 'You can reach us at +91-9035405857 (Call/WhatsApp), email customercare@chockirganache.com, or visit us at Balaji Layout, Tata Nagar Circle, Bangalore - 560094. A map and directions are available on the Contact Us page.';
    } elseif (str_contains($q, 'product') || str_contains($q, 'sell') || str_contains($q, 'menu')) {
        $replyText = 'We offer delicious homemade chocolates, celebration cakes, brownies and chocolate fudges. What would you like to explore?';
    } else {
        $replyText = "I'm here to help with Chockie Ganache products, orders and website information. Is there anything about our collections I can help you with?";
    }
}

if ($replyText === '') {
    http_response_code(502);
    echo json_encode([
        'ok' => false,
        'message' => 'I am having trouble connecting right now. Please try again or reach us on WhatsApp at +91-9035405857.'
    ]);
    exit;
}

echo json_encode(['ok' => true, 'reply' => $replyText]);
