<?php
include 'koneksi.php';

$method = $_SERVER['REQUEST_METHOD'];
$data = json_decode(file_get_contents("php://input"), true);

if ($method == 'GET') {
    $user_id = $_GET['user_id'] ?? null;
    
    if ($user_id) {
        $query = "SELECT orders.*, users.nama as customer_name FROM orders 
                  JOIN users ON orders.user_id = users.id 
                  WHERE orders.user_id = '$user_id' ORDER BY orders.id DESC";
    } else {
        $query = "SELECT orders.*, users.nama as customer_name FROM orders 
                  JOIN users ON orders.user_id = users.id 
                  ORDER BY orders.id DESC";
    }
    
    $result = mysqli_query($conn, $query);
    $orders = [];
    while ($row = mysqli_fetch_assoc($result)) {
        $orders[] = $row;
    }
    echo json_encode(["status" => "success", "data" => $orders]);
}
elseif ($method == 'POST') {
    $order_code   = "ORD-" . rand(1000, 9999);
    $user_id      = mysqli_real_escape_string($conn, $data['user_id']);
    $imei_number  = mysqli_real_escape_string($conn, $data['imei_number']);
    $device_brand = mysqli_real_escape_string($conn, $data['device_brand']);
    $service_type = mysqli_real_escape_string($conn, $data['service_type']);
    $price        = ($service_type == 'Permanen') ? 450000 : 150000;

    $query = "INSERT INTO orders (order_code, user_id, imei_number, device_brand, service_type, price, status) 
              VALUES ('$order_code', '$user_id', '$imei_number', '$device_brand', '$service_type', '$price', 'Pending')";

    if (mysqli_query($conn, $query)) {
        echo json_encode(["status" => "success", "message" => "Order IMEI berhasil dibuat!", "order_code" => $order_code]);
    } else {
        echo json_encode(["status" => "error", "message" => "Gagal membuat order"]);
    }
}
elseif ($method == 'PUT') {
    $id     = mysqli_real_escape_string($conn, $data['id']);
    $status = mysqli_real_escape_string($conn, $data['status']);

    $query = "UPDATE orders SET status='$status' WHERE id='$id'";
    if (mysqli_query($conn, $query)) {
        echo json_encode(["status" => "success", "message" => "Status order berhasil diperbarui!"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Gagal memperbarui status"]);
    }
}
elseif ($method == 'DELETE') {
    $id = $_GET['id'] ?? $data['id'];
    $id = mysqli_real_escape_string($conn, $id);

    $query = "DELETE FROM orders WHERE id='$id'";
    if (mysqli_query($conn, $query)) {
        echo json_encode(["status" => "success", "message" => "Data order berhasil dihapus!"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Gagal menghapus data"]);
    }
}
?>