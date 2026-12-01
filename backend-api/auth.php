<?php
include 'koneksi.php';

$data = json_decode(file_get_contents("php://input"), true);
$action = $_GET['action'] ?? '';

if ($action == 'login') {
    $email = mysqli_real_escape_string($conn, $data['email']);
    $password = mysqli_real_escape_string($conn, $data['password']);

    $query = "SELECT id, nama, email, role FROM users WHERE email='$email' AND password='$password'";
    $result = mysqli_query($conn, $query);

    if (mysqli_num_rows($result) > 0) {
        $user = mysqli_fetch_assoc($result);
        echo json_encode(["status" => "success", "message" => "Login berhasil", "user" => $user]);
    } else {
        echo json_encode(["status" => "error", "message" => "Email atau password salah!"]);
    }
} 
elseif ($action == 'register') {
    $nama = mysqli_real_escape_string($conn, $data['nama']);
    $email = mysqli_real_escape_string($conn, $data['email']);
    $password = mysqli_real_escape_string($conn, $data['password']);

    $cek = mysqli_query($conn, "SELECT id FROM users WHERE email='$email'");
    if (mysqli_num_rows($cek) > 0) {
        echo json_encode(["status" => "error", "message" => "Email sudah terdaftar!"]);
        exit();
    }

    $query = "INSERT INTO users (nama, email, password, role) VALUES ('$nama', '$email', '$password', 'customer')";
    if (mysqli_query($conn, $query)) {
        echo json_encode(["status" => "success", "message" => "Registrasi berhasil, silakan login!"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Gagal mendaftar"]);
    }
}
?>