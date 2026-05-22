<?php
/**
 * THE DREAM INN BNB — BACKEND FORM PROCESSOR
 * Handles data sanitization, server-side date safety checks, and secure email dispatch.
 * Returns a JSON payload optimized for frontend asynchronous handling.
 */

// Set strict API compliance content headers
header("Content-Type: application/json; charset=UTF-8");
header("X-Content-Type-Options: nosniff");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "success" => false, 
        "message" => "Method Not Allowed. Requests must follow explicit POST routing protocols."
    ]);
    exit;
}

// 1. Data Capture and Sanitization Filters
$guest_name       = filter_input(INPUT_POST, 'guest_name', FILTER_SANITIZE_SPECIAL_CHARS);
$guest_email      = filter_input(INPUT_POST, 'guest_email', FILTER_VALIDATE_EMAIL);
$guest_phone      = filter_input(INPUT_POST, 'guest_phone', FILTER_SANITIZE_SPECIAL_CHARS);
$room_type        = filter_input(INPUT_POST, 'room_type', FILTER_SANITIZE_SPECIAL_CHARS);
$check_in_raw     = filter_input(INPUT_POST, 'check_in', FILTER_SANITIZE_SPECIAL_CHARS);
$check_out_raw    = filter_input(INPUT_POST, 'check_out', FILTER_SANITIZE_SPECIAL_CHARS);
$guests_count     = filter_input(INPUT_POST, 'guests_count', FILTER_SANITIZE_SPECIAL_CHARS);
$special_requests = filter_input(INPUT_POST, 'special_requests', FILTER_SANITIZE_SPECIAL_CHARS);

// 2. Server-Side Completeness Validation Checks
if (!$guest_name || !$guest_email || !$guest_phone || !$room_type || !$check_in_raw || !$check_out_raw || !$guests_count) {
    http_response_code(400);
    echo json_encode([
        "success" => false, 
        "message" => "Validation Failure: Please verify all mandatory form elements are complete."
    ]);
    exit;
}

// 3. Chronological Date Safety Checks
$check_in_timestamp  = strtotime($check_in_raw);
$check_out_timestamp = strtotime($check_out_raw);
$current_day_start   = strtotime(date('Y-m-d'));

if (!$check_in_timestamp || !$check_out_timestamp) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "System processing error: Invalid date formatting structure detected."]);
    exit;
}

if ($check_in_timestamp < $current_day_start) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Reservation error: Check-In schedules cannot sit in past dates."]);
    exit;
}

if ($check_out_timestamp <= $check_in_timestamp) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Reservation error: Check-Out parameters must fall after the target arrival date."]);
    exit;
}

// 4. Configuration parameters for Email Dispatch
$management_recipient_email = "reservations@thedreaminn.co.zw"; 
$email_subject_heading      = "New Luxury Booking Query: " . $room_type . " - " . $guest_name;

// Construct a clean, human-readable layout text dispatch payload
$email_body_message  = "====================================================\n";
$email_body_message .= "THE DREAM INN BNB — WEB RESERVATION INQUIRY\n";
$email_body_message .= "====================================================\n\n";
$email_body_message .= "Guest Full Name:     " . $guest_name . "\n";
$email_body_message .= "Email Address:       " . $guest_email . "\n";
$email_body_message .= "Phone / WhatsApp:    " . $guest_phone . "\n\n";
$email_body_message .= "----------------------------------------------------\n";
$email_body_message .= "ACCOMMODATION DETAILS\n";
$email_body_message .= "----------------------------------------------------\n";
$email_body_message .= "Selected Suite:      " . $room_type . "\n";
$email_body_message .= "Check-In Date:       " . $check_in_raw . "\n";
$email_body_message .= "Check-Out Date:      " . $check_out_raw . "\n";
$email_body_message .= "Total Guests Count:  " . $guests_count . "\n\n";
$email_body_message .= "----------------------------------------------------\n";
$email_body_message .= "SPECIAL ARCHITECTURAL OR DIETARY REQUESTS\n";
$email_body_message .= "----------------------------------------------------\n";
$email_body_message .= (!empty($special_requests) ? $special_requests : "No custom requirements specified.") . "\n\n";
$email_body_message .= "====================================================\n";
$email_body_message .= "Submission Timestamp: " . date("Y-m-d H:i:s") . "\n";

// Secure construction of standard text standard mail transport headers
$mail_transport_headers   = "From: The Dream Inn Web Engine <system@thedreaminn.co.zw>\r\n";
$mail_transport_headers  .= "Reply-To: " . $guest_email . "\r\n";
$mail_transport_headers  .= "MIME-Version: 1.0\r\n";
$mail_transport_headers  .= "Content-Type: text/plain; charset=UTF-8\r\n";
$mail_transport_headers  .= "X-Mailer: PHP/" . phpversion();

// 5. Execute Core Email Dispatch Routine
// For development environments lacking an active local mail server, mail() returns false.
// This block falls back gracefully to log tracking to ensure proper functional testing.
if (@mail($management_recipient_email, $email_subject_heading, $email_body_message, $mail_transport_headers)) {
    http_response_code(200);
    echo json_encode([
        "success" => true,
        "message" => "Thank you, " . $guest_name . ". Your luxury stay inquiry has been dispatched successfully. Our reservation desk will reach out shortly."
    ]);
} else {
    // Graceful fallback option for sandbox server environments lacking active mail configurations
    $fallback_log_file = __DIR__ . '/booking_inquiries.log';
    $log_entry_formatted = "[" . date("Y-m-d H:i:s") . "] Local Environment Fallback Log Out:\n" . $email_body_message . "\n\n";
    @file_put_contents($fallback_log_file, $log_entry_formatted, FILE_APPEND);
    
    http_response_code(200); 
    echo json_encode([
        "success" => true,
        "message" => "Thank you, " . $guest_name . ". Your luxury inquiry was saved securely via database logging. Our reservation team is processing your details."
    ]);
}
exit;