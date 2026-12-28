import {
  BrowserRouter,
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
} from "react-router";
import CartPage from "#/app/cart/cart-page";
import CatalogPage from "#/app/catalog/catalog-page";
import CheckoutPage from "#/app/checkout/checkout-page";
import OrderConfirmationPage from "#/app/order/order-confirmation-page";
import { getCartCount } from "#/modules/cart/cart.helpers";
import { CartStore } from "#/modules/cart/cart.store";
import { useProducts } from "#/modules/product/product.hooks";

function navClassName({ isActive }: { isActive: boolean }) {
  return `rounded-lg px-3 py-1.5 text-sm ${
    isActive ? "bg-neutral-900 text-white" : "text-neutral-700"
  }`;
}

function AppLayout() {
  const catalog = useProducts();
  const items = CartStore((state) => state.items);
  const cartCount = getCartCount(items);

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <NavLink
            to="/"
            className="text-sm tracking-wide text-neutral-500 uppercase"
          >
            Lineate
          </NavLink>
          <nav className="flex gap-2">
            <NavLink to="/" end className={navClassName}>
              Catalog
            </NavLink>
            <NavLink to="/cart" className={navClassName}>
              Cart{cartCount > 0 ? ` (${cartCount})` : ""}
            </NavLink>
          </nav>
        </div>
      </header>
      <Outlet context={catalog} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<CatalogPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="orders/:id" element={<OrderConfirmationPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
