import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Box } from "@chakra-ui/react";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";

export default function App() {
  return (
    <BrowserRouter>
      <Box minH="100vh" bg="#060912" position="relative" overflow="hidden">
        <Box
          position="fixed"
          inset={0}
          zIndex={0}
          pointerEvents="none"
          bgImage={`
            radial-gradient(ellipse 80% 50% at 50% -10%, rgba(0,196,245,0.06) 0%, transparent 60%),
            radial-gradient(ellipse 60% 40% at 80% 80%, rgba(168,85,247,0.04) 0%, transparent 50%)
          `}
        />
        <Box
          position="fixed"
          inset={0}
          zIndex={0}
          pointerEvents="none"
          opacity={0.035}
          bgImage={`
            linear-gradient(rgba(0,196,245,0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,196,245,0.5) 1px, transparent 1px)
          `}
          bgSize="60px 60px"
        />
        <Box position="relative" zIndex={1}>
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
          </Routes>
        </Box>
      </Box>
    </BrowserRouter>
  );
}
