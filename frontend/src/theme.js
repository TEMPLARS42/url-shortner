import { extendTheme } from "@chakra-ui/react";

const theme = extendTheme({
  config: {
    initialColorMode: "dark",
    useSystemColorMode: false,
  },
  colors: {
    brand: {
      50: "#e0faff",
      100: "#b3f0ff",
      200: "#80e5ff",
      300: "#4dd9ff",
      400: "#1aceff",
      500: "#00c4f5",
      600: "#009dc4",
      700: "#007693",
      800: "#005062",
      900: "#002a32",
    },
    purple: {
      400: "#c084fc",
      500: "#a855f7",
      600: "#9333ea",
    },
    surface: {
      50: "#0d1526",
      100: "#111f36",
      200: "#152644",
      300: "#1a2e52",
    },
  },
  fonts: {
    heading: `'Outfit', sans-serif`,
    body: `'DM Sans', sans-serif`,
    mono: `'JetBrains Mono', monospace`,
  },
  styles: {
    global: {
      "html, body": {
        bg: "#060912",
        color: "#e2e8f0",
        minHeight: "100vh",
      },
      "*": {
        borderColor: "#1e2d45 !important",
      },
      "::-webkit-scrollbar": {
        width: "6px",
      },
      "::-webkit-scrollbar-track": {
        bg: "#060912",
      },
      "::-webkit-scrollbar-thumb": {
        bg: "#1e3250",
        borderRadius: "3px",
      },
      "::selection": {
        bg: "rgba(0, 196, 245, 0.25)",
      },
    },
  },
  components: {
    Button: {
      variants: {
        brand: {
          bg: "transparent",
          border: "1px solid",
          borderColor: "brand.500",
          color: "brand.400",
          fontFamily: "mono",
          fontWeight: "500",
          letterSpacing: "0.02em",
          _hover: {
            bg: "rgba(0,196,245,0.08)",
            boxShadow: "0 0 20px rgba(0,196,245,0.2)",
          },
          _active: {
            bg: "rgba(0,196,245,0.15)",
          },
        },
        solid: {
          bg: "brand.500",
          color: "#060912",
          fontWeight: "700",
          _hover: {
            bg: "brand.400",
            boxShadow: "0 0 30px rgba(0,196,245,0.35)",
          },
          _active: {
            bg: "brand.600",
          },
        },
        ghost: {
          color: "gray.400",
          _hover: {
            bg: "rgba(255,255,255,0.04)",
            color: "gray.200",
          },
        },
        danger: {
          bg: "transparent",
          border: "1px solid",
          borderColor: "red.700",
          color: "red.400",
          _hover: {
            bg: "rgba(239,68,68,0.08)",
          },
        },
      },
    },
    Input: {
      variants: {
        filled: {
          field: {
            bg: "#0d1526",
            border: "1px solid",
            borderColor: "#1e2d45",
            color: "gray.100",
            fontFamily: "body",
            _hover: {
              bg: "#111f36",
              borderColor: "#294060",
            },
            _focus: {
              bg: "#111f36",
              borderColor: "brand.500",
              boxShadow: "0 0 0 1px rgba(0,196,245,0.4)",
            },
          },
        },
      },
      defaultProps: {
        variant: "filled",
      },
    },
    Select: {
      variants: {
        filled: {
          field: {
            bg: "#0d1526",
            border: "1px solid",
            borderColor: "#1e2d45",
            color: "gray.100",
            _hover: {
              bg: "#111f36",
              borderColor: "#294060",
            },
            _focus: {
              bg: "#111f36",
              borderColor: "brand.500",
            },
          },
        },
      },
      defaultProps: {
        variant: "filled",
      },
    },
    Modal: {
      baseStyle: {
        dialog: {
          bg: "#0d1526",
          border: "1px solid #1e2d45",
        },
        overlay: {
          bg: "rgba(6,9,18,0.85)",
          backdropFilter: "blur(4px)",
        },
      },
    },
    Badge: {
      variants: {
        code: {
          bg: "rgba(0,196,245,0.1)",
          color: "brand.400",
          fontFamily: "mono",
          fontSize: "xs",
          fontWeight: "600",
          px: 2,
          py: 0.5,
          borderRadius: "md",
          border: "1px solid rgba(0,196,245,0.2)",
          letterSpacing: "0.04em",
        },
      },
    },
    Tooltip: {
      baseStyle: {
        bg: "#0d1526",
        color: "gray.200",
        border: "1px solid #1e2d45",
        borderRadius: "md",
        fontSize: "xs",
      },
    },
  },
});

export default theme;
