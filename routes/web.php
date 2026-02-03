<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\InventoryController;

Route::get('/', [InventoryController::class, 'InventoryPage']);
Route::get('/inventory/items', [InventoryController::class, 'index']);
Route::post('/inventory/items', [InventoryController::class, 'store']);
Route::put('/inventory/items/{id}', [InventoryController::class, 'update']);
Route::delete('/inventory/items/{id}', [InventoryController::class, 'destroy']);
