# Flower Launcher Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax.

**Goal:** One tiny, dismissible entry point for Living World.
**Architecture:** Pure preference helpers and DOM launcher; reparent existing panels while dialog is open, restore on close. No duplicate module instances.
**Tech Stack:** ES modules, CSS, native dialog, Node test.
**Spec:** docs/superpowers/specs/2026-12-21-flower-launcher-design.md

## Tasks
- [x] Write tests for defaults, validation, clamping and disabled pins; run red before implementation.
- [x] Implement ui/launcher-model.js and run the four tests locally.
- [x] Implement ui/launcher.js and ui/launcher.css; integrate with index.js without changing AI or storage.
- [ ] Verify full suite on checked-out repository and smoke-test desktop/mobile SillyTavern: drag vs click, close, hidden recovery, switching chat, disabling module, reopening same panel, keyboard focus.

## Review focus
Narrow screens, chat switching, hidden recovery, unavailable modules, drag suppression. Native isolated browser tests unavailable in current session; do not label as stable.
