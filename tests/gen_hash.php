<?php
// Génère un hash bcrypt correct pour un mot de passe de test local.
require __DIR__ . '/../includes/functions.php';
echo password_hash('admin123', PASSWORD_DEFAULT), PHP_EOL;
