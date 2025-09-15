import { Georama } from "next/font/google"
import localFont from "next/font/local"

export const georama = Georama({
    subsets: ["latin"],
    variable: "--font-georama",
})

export const localGeorgia = localFont({
    src: "../../fonts/georgia.ttf",
    variable: "--font-georgia",
})

export const localGothamMedium = localFont({
    src: "../../fonts/Gotham Fonts Family/Gotham-Medium.otf",
    variable: "--font-gotham-medium",
})

export const localGotham = localFont({
    src: "../../fonts/Gotham Fonts Family/Gotham-Light.otf",
    variable: "--font-gotham",
})