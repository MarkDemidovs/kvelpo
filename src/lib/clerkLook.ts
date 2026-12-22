/** Clerk's own windows (sign-in, account) in the site's colours, light and dark. */
export const clerkTheme = {
  variables: {
    colorPrimary: "#1D46F2",
    colorPrimaryForeground: "#FFFFFF",
    colorBackground: "var(--page)",
    colorForeground: "var(--text)",
    colorMutedForeground: "var(--text-2)",
    colorNeutral: "var(--text)",
    colorInput: "var(--field)",
    colorInputForeground: "var(--text)",
    borderRadius: "8px",
    fontFamily: "inherit",
    fontSize: "1rem",
  },
  elements: { formButtonPrimary: { backgroundImage: "none", boxShadow: "none", "&::after": { display: "none" } } },
};

/** The form as part of the sign-in and sign-up pages instead of a card. */
export const clerkPageLook = {
  elements: {
    rootBox: { width: "100%" },
    cardBox: { width: "100%", maxWidth: "440px", boxShadow: "none", border: "0", borderRadius: "0" },
    card: { boxShadow: "none", border: "0", padding: "0", background: "transparent" },
    header: { display: "none" },
    footer: { background: "transparent" },
    footerAction: { justifyContent: "flex-start", padding: "16px 0 0" },
    socialButtonsBlockButton: { minHeight: "52px" },
    formFieldInput: { minHeight: "54px", fontSize: "18px" },
    formButtonPrimary: { minHeight: "56px", fontSize: "18px", boxShadow: "none", backgroundImage: "none" },
  },
};
