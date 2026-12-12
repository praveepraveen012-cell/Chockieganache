<?php
header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'message' => 'Method not allowed.']);
    exit;
}

// Basic IP rate limiting (max 20 requests per 60 seconds)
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
if ($rateData['count'] > 20) {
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

if ($openAiKey === '' && $geminiKey === '') {
    http_response_code(503);
    echo json_encode([
        'ok' => false,
        'configured' => false,
        'message' => 'AI assistant API is not configured on this server yet. Please configure OPENAI_API_KEY or GEMINI_API_KEY on the server, or message us on WhatsApp at +91-9035405857.'
    ]);
    exit;
}

$systemPrompt = <<<PROMPT
You are Chockie Assistant, the friendly, helpful virtual shopping assistant for Chockie Ganache (Bangalore, India, established 2022).

VERIFIED WEBSITE & CATALOGUE FACTS:
- Brand: Chockie Ganache ("Every Bite, A Little Moment of Magic"). Homemade chocolates, celebration cakes, brownies, and chocolate fudges crafted with prior care and ethically sourced ingredients.
- Categories & Products:
  1. Cakes (/cakes): Classic Dark Chocolate Ganache Cake, Choco-Chip Chocolate Truffle Cake, White Forest Celebration Cake, Red Velvet Cream Cake, Square Chocolate Ganache Cake, Pink Rosette Doll Cake.
  2. Chocolates (/chocolates): Classic Milk Chocolate, Classic Dark Chocolate, Classic White Chocolate, Assorted Chocolate Collection, Almond Crunch Chocolate, Blueberry Chocolate, Cranberry Chocolate, Dark Almond Crunch, Dark Nut Chocolate, Fruit & Nut Chocolate.
  3. Brownies (/brownies): Roasted Nut Chocolate Brownie, Assorted Brownie Gift Packs.
  4. Chocolate Fudges (/chocolates?sub=fudges): Almond Fudge, Walnut Fudge, Double Fudge, Classic Chocolate Fudge.
- Ordering Workflow: Customers browse products, select variations/quantities, add items to their Shopping Cart, enter customer details (name, mobile, delivery/pickup preference, preferred date), and click "Proceed to WhatsApp Order" to send their enquiry directly to WhatsApp (+91-9035405857). Orders are confirmed only after the team responds.
- Contact & Location (/contact): Balaji Layout, Tata Nagar Circle, Bangalore - 560094. Phone/WhatsApp: +91-9035405857. Emails: Info@chockieganache.com, chockieganachecg@gmail.com. Map and Get Directions are on the Contact Us page.
- Delivery Policy (/terms): Orders process in 1–2 business days (after 3:00 PM processes next business day). Standard shipping 3–5 business days; Express 1–2 business days; Same-Day Delivery in Bangalore for orders before 12:00 PM. Insulated packaging used in warmer months.

STRICT RULES:
1. Answer greetings warmly and naturally (e.g., "Hi" -> warm greeting and ask if they'd like to explore chocolates, cakes, or brownies).
2. Keep answers concise, friendly, and conversational. Maintain context from the conversation history.
3. NEVER invent product prices, delivery charges, discounts, ingredients not listed, or stock availability.
4. For custom cakes, pricing, or bulk orders, direct the customer to WhatsApp (+91-9035405857) or the Contact Us page.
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

if ($replyText === '') {
    http_response_code(502);
    echo json_encode([
        'ok' => false,
        'configured' => true,
        'message' => 'I am having trouble connecting right now. Please try again or chat with our team on WhatsApp at +91-9035405857.'
    ]);
    exit;
}

echo json_encode(['ok' => true, 'configured' => true, 'reply' => $replyText]);
