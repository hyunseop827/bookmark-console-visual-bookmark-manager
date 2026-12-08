// Loaded in the gallery's <head>, before the page is drawn, so it never shows in the wrong theme, backdrop
// or (064) folder shape.
import { startBackdrop } from './backdrop';
import { startFolderShape } from './folder-shape';
import { startTheme } from './theme';

startTheme();
startBackdrop();
startFolderShape();
