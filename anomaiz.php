<?php
$months = 12; // can be 6, 12, 24, 60 etc.
$pdo = new PDO('mysql:host=localhost;dbname=live_crossway', 'root', '');

   $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Query to get one row
    $stmt = $pdo->prepare("SELECT * FROM companies LIMIT 1");
    $stmt->execute();

    // Fetch one row
    $company = $stmt->fetch(PDO::FETCH_ASSOC);

    // Output result
    if ($company) {
       
        $months = $company['anomize_month'];

        echo time();
    } 
    // die

// Fetch rows from last N months
$sql = "SELECT * FROM persons 
        WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL :months MONTH) 
        AND anomize = 0 
        AND type != 'administrator'";
$stmt = $pdo->prepare($sql);
$stmt->bindValue(':months', $months, PDO::PARAM_INT);
$stmt->execute();
$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

// echo "<pre>";
// print_r($rows);


// Update each row
foreach ($rows as $row) {
    $id = $row['id'];

    $update = $pdo->prepare("
        UPDATE persons 
        SET 
            first_name = :first_name,
            last_name = :last_name,
            email = :email,
            phone = :phone,
            line1 = :line1,
            anomize = :anomize
        WHERE id = :id
    ");

    $update->execute([
        ':first_name' => 'first_name' . time(),
        ':last_name' => 'last_name' . time(),
        ':email' => base64_encode('email' . time()),
        ':phone' => base64_encode(time()),
        ':line1' => base64_encode('line1' . time()),
        ':anomize' => 1,
        ':id' => $id
    ]);

    // echo "Updated ID: $id<br>";
    // die;
}