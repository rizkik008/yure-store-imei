<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') { http_response_code(200); exit(); }
$conn = mysqli_connect("localhost", "root", "", "db_imei_store");
if (!$conn) { echo json_encode(["status" => "error", "message" => "Koneksi gagal: " . mysqli_connect_error()]); exit(); }
?>
