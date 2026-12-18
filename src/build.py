#!/usr/bin/env python3
"""Sly Dots and Boxes build: writes ../site/dots-and-boxes/ (index.html, sw.js, manifest.webmanifest, .htaccess) from game.json, the
game's own files in this folder and the copy of the Sly kit in src/kit/."""
import os, sys
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(H, 'kit'))
import slykit
slykit.main(H)
