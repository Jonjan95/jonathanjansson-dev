// Early theme apply (imported from <head>) so fog/night matches preference
// before the body paints as much as the CSP allows.
import { applyTheme, preferredTheme } from "./theme";

applyTheme(preferredTheme());
