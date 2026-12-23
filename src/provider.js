import { ChakraProvider, extendTheme } from "@chakra-ui/react";

const theme = extendTheme({
  fonts: {
    heading: `'Plus Jakarta Sans', 'Inter', system-ui, sans-serif`,
    body: `'Inter', system-ui, sans-serif`,
  },
  styles: {
    global: {
      body: {
        bg: "#F6F7F9",
        color: "#0F172A",
      },
    },
  },
  components: {
    Modal: {
      baseStyle: {
        dialog: {
          borderRadius: "16px",
          boxShadow: "0 24px 48px -12px rgba(15, 23, 42, 0.18)",
        },
      },
    },
  },
});

export function Provider({ children }) {
  return (
    <ChakraProvider
      theme={theme}
      toastOptions={{
        defaultOptions: {
          position: "top-right",
          duration: 3200,
          isClosable: true,
        },
      }}
    >
      {children}
    </ChakraProvider>
  );
}
