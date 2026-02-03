<?php

namespace App\Http\Controllers;

use Carbon\Carbon;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

use Illuminate\Http\Request;

class InventoryController extends Controller
{
        private string $storagePath = 'inventory.json';

    public function InventoryPage()
    {
        return view('inventory');
    }

    public function index()
    {
        $items = $this->readItems();

        usort($items, function ($a, $b) {
            return strcmp($b['submitted_at'], $a['submitted_at']);
        });

        return response()->json(['items' => $items]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_name' => ['required', 'string', 'max:255'],
            'quantity_in_stock' => ['required', 'integer', 'min:0'],
            'price_per_item' => ['required', 'numeric', 'min:0'],
        ]);

        $items = $this->readItems();

        $item = [
            'id' => (string) Str::uuid(),
            'product_name' => $validated['product_name'],
            'quantity_in_stock' => (int) $validated['quantity_in_stock'],
            'price_per_item' => (float) $validated['price_per_item'],
            'submitted_at' => Carbon::now()->toIso8601String(),
        ];

        $items[] = $item;
        $this->writeItems($items);

        return response()->json(['item' => $item], 201);
    }

    public function update(Request $request, string $id)
    {
        $validated = $request->validate([
            'product_name' => ['required', 'string', 'max:255'],
            'quantity_in_stock' => ['required', 'integer', 'min:0'],
            'price_per_item' => ['required', 'numeric', 'min:0'],
        ]);

        $items = $this->readItems();
        $updatedItem = null;

        foreach ($items as &$item) {
            if ($item['id'] === $id) {
                $item['product_name'] = $validated['product_name'];
                $item['quantity_in_stock'] = (int) $validated['quantity_in_stock'];
                $item['price_per_item'] = (float) $validated['price_per_item'];
                $updatedItem = $item;
                break;
            }
        }
        unset($item);

        if (!$updatedItem) {
            return response()->json(['message' => 'Item not found.'], 404);
        }

        $this->writeItems($items);

        return response()->json(['item' => $updatedItem]);
    }

    private function readItems(): array
    {
        $disk = Storage::disk('local');

        if (!$disk->exists($this->storagePath)) {
            $disk->put($this->storagePath, json_encode([], JSON_PRETTY_PRINT));
            return [];
        }

        $raw = $disk->get($this->storagePath);
        $decoded = json_decode($raw, true);

        return is_array($decoded) ? $decoded : [];
    }

    private function writeItems(array $items): void
    {
        Storage::disk('local')->put(
            $this->storagePath,
            json_encode($items, JSON_PRETTY_PRINT)
        );
    }

        public function destroy(string $id)
    {
        $items = $this->readItems();
        $remaining = [];
        $deletedItem = null;

        foreach ($items as $item) {
            if ($item['id'] === $id) {
                $deletedItem = $item;
                continue;
            }
            $remaining[] = $item;
        }

        if (!$deletedItem) {
            return response()->json(['message' => 'Item not found.'], 404);
        }

        $this->writeItems($remaining);

        return response()->json(['item' => $deletedItem]);
    }
}
