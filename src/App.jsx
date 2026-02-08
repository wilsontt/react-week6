import { useState, useEffect } from "react";
import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import axios from "axios";
import Navbar from "./components/common/Navbar";
// 客戶前台頁面
import Home from "./pages/Home";
import About from "./pages/About";
import ProductList from "./pages/ProductList";
import Cart from "./pages/Cart";

// 後台登入及管理頁面
import Login from "../admin/pages/Login";
import ProductEditPage from "../admin/pages/ProductEditPage";
import ProductListPage from "../admin/pages/ProductListPage";

/** 從 Cookie 取得 hexToken 值（重整後還原 API 認證用） */
function getTokenFromCookie() {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/hexToken=([^;]+)/);
  return match ? match[1].trim() : null;
}

/** 從 Cookie 檢查是否已有 hexToken（登入狀態） */
function getInitialAuth() {
  return !!getTokenFromCookie();
}

/** 後台保護層：未登入則導向 /Admin/Login */
function ProtectedRoute({ isAuth, children }) {
  if (!isAuth) return <Navigate to="/Admin/Login" replace />;
  return children;
}

/** 後台版面：僅渲染子路由的 Outlet */
function AdminLayout() {
  return <Outlet />;
}

function App() {
  const [isAuth, setIsAuth] = useState(getInitialAuth);

  /** 重整後從 Cookie 還原 token 到 axios，避免後台 API 401 */
  useEffect(() => {
    const token = getTokenFromCookie();
    if (token) {
      axios.defaults.headers.common.Authorization = token;
    }
  }, []);

  return (
    <div className="App">
      {/* 導覽列：桌機橫向、行動裝置漢堡選單；登入後顯示後台下拉選單 */}
      <Navbar isAuth={isAuth} setIsAuth={setIsAuth} />
      <div
        className="container-fluid min-vh-100 d-flex flex-column px-4 px-md-5"
        style={{ marginTop: '15px', maxWidth: '1600px', marginLeft: 'auto', marginRight: 'auto' }}
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/ProductList" element={<ProductList />} />
          <Route path="/Cart" element={<Cart />} />
          <Route path="/Admin" element={<AdminLayout />}>
            <Route index element={<Navigate to={isAuth ? "/Admin/ProductListPage" : "/Admin/Login"} replace />} />
            <Route path="Login" element={<Login setIsAuth={setIsAuth} />} />
            <Route
              path="ProductListPage"
              element={
                <ProtectedRoute isAuth={isAuth}>
                  <ProductListPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="ProductEditPage"
              element={
                <ProtectedRoute isAuth={isAuth}>
                  <ProductEditPage />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
      </div>
      {/* 頁尾區塊 */}
      <footer className="bg-dark text-center text-lg-start mt-auto">
        <div className="text-center p-3">
          <small className="text-white">Copyright &copy; Wilson 威爾森 2026 | </small>
          <small className="text-white">All rights reserved | </small>
          <small className="text-white">服務信箱: <a href="mailto:wilson.tzo@gmail.com" className="text-white">wilson.tzo@gmail.com</a></small>
        </div>
      </footer>
    </div>      
  )
}

export default App
