<!doctype html>
<html lang="en">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">
        <title>Inventory Tracker</title>
        <link
            href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"
            rel="stylesheet"
        >
        <link
            rel="stylesheet"
            href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
        >
    </head>
    <body>
        <div class="container py-5">
            <div class="row justify-content-center">
                <div class="col-lg-10">
                    <div class="d-flex justify-content-between align-items-center mb-4">
                        <div class="mx-auto">
                            <h1 class="text-uppercase text-primary fw-semibold mb-1">Inventory</h1>
                        </div>
                    </div>

                    <div class="card p-4 mb-4">
                        <form id="inventory-form" class="row g-3">
                            <div class="col-md-5">
                                <label class="form-label" for="product_name">Name</label>
                                <input
                                    type="text"
                                    class="form-control"
                                    id="product_name"
                                    name="product_name"
                                    placeholder="Product name"
                                    required
                                >
                            </div>
                            <div class="col-md-3">
                                <label class="form-label" for="quantity_in_stock">Qty</label>
                                <input
                                    type="number"
                                    class="form-control"
                                    id="quantity_in_stock"
                                    name="quantity_in_stock"
                                    placeholder="quantity"
                                    min="0"
                                    step="1"
                                    required
                                >
                            </div>
                            <div class="col-md-4">
                                <label class="form-label" for="price_per_item">Price</label>
                                <div class="input-group">
                                    <span class="input-group-text">$</span>
                                    <input
                                        type="number"
                                        class="form-control"
                                        id="price_per_item"
                                        name="price_per_item"
                                        placeholder="price"
                                        min="0"
                                        step="0.01"
                                        required
                                    >
                                </div>
                            </div>
                            <div class="col-12 d-flex justify-content-between align-items-center">
                                <div id="status-message" class="small text-muted"></div>
                                <button class="btn btn-primary px-4" type="submit">Add item</button>
                            </div>
                        </form>
                    </div>

                    <div class="card p-4">
                        <div class="table-responsive">
                            <table class="table align-middle mb-0" id="inventory-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Qty</th>
                                        <th>Price</th>
                                        <th>Date Entered</th>
                                        <th>Subtotal</th>
                                        <th class="text-end"></th>
                                    </tr>
                                </thead>
                                <tbody></tbody>
                                <tfoot>
                                    <tr class="table-light fw-semibold">
                                        <td colspan="4">Sum total</td>
                                        <td id="sum-total" colspan="2">$0.00</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <script src="/js/inventory.js"></script>
    </body>
</html>
