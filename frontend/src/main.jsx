import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { store } from "./store/store";
import "./index.css";

import App from "./App";
import Layout from "./Layout";
import Dashboard from "./pages/Dashboard";
import ComplaintDetails from "./pages/ComplaintDetails";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: <App />,
      },
      {
        path: "dashboard",
        element: <Dashboard />,
      },
      {
        path: "complaints/:id",
        element: <ComplaintDetails />,
      },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  </React.StrictMode>
);