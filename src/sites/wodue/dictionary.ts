// This lazy chunk retains the licensed offline guesses and their notices.
import data from "../../../content/wodue/guesses.json";
import { products } from "../registry";
import { createAcceptedWords } from "./acceptedWords";

// The bundled public snapshot is not a staging dictionary.
const staging = typeof window !== "undefined" && window.location.hostname === products.wodue.stage;
export const accepted = createAcceptedWords(staging ? null : new Set(data.words.split(" ")));
export const notice = data.notice;
