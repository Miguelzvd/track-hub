import { BrowserRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { DashboardPage } from "./pages/DashboardPage";
import { NewTrackingPage } from "./pages/NewTrackingPage";
import { TrackingDetailPage } from "./pages/TrackingDetailPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/new" element={<NewTrackingPage />} />
          <Route path="/trackings/:codigo" element={<TrackingDetailPage />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
