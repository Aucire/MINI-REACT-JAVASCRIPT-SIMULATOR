# MINIREACT FRAMEWORK

A from-scratch simulation of the React framework built with pure vanilla JavaScript. No React, no dependencies, no build tools — just the raw Javascript logic that powers one of the most widely used UI libraries in the world.

Built as a deep-dive learning exercise to understand what React is actually doing under the hood.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Project Structure](#project-structure)
- [How to Run](#how-to-run)
- [Architecture Deep Dive](#architecture-deep-dive)
  - [Virtual DOM](#1-virtual-dom)
  - [createElement](#2-createelement)
  - [createDOM](#3-createdom)
  - [applyProps](#4-applyprops)
  - [Diffing and Patching](#5-diffing-and-patching)
  - [useState](#6-usestate)
  - [rerender](#7-rerender)
  - [MiniReact.render](#8-minireactrender)
- [Render Lifecycle](#render-lifecycle)
- [The Golden Rule of Hooks](#the-golden-rule-of-hooks)
- [React vs MiniReact](#react-vs-minireact)
- [Requirements](#requirements)

---

## Overview

Most developers use React daily without knowing what's happening beneath `useState`, JSX, or re-renders. This project peels back every layer and rebuilds it from scratch — in under 200 lines of readable, commented JavaScript.

By reading and running this code you will understand:

- What JSX actually compiles down to
- What a virtual DOM really is and why it exists
- How React knows what changed and only updates that part
- Why `useState` uses an array and a cursor internally
- Why React's hook rules exist and what breaks without them

---

## Features

- `createElement` — builds virtual DOM nodes (what JSX compiles to)
- `createDOM` — converts virtual nodes into real DOM elements
- `applyProps` — handles attributes and event listeners on DOM elements
- `diff` — compares old and new virtual DOM trees and patches only what changed
- `useState` — full hook simulation with state persistence across renders
- `rerender` — triggered automatically on every `setState` call
- `MiniReact.render` — mounts your root component into the real DOM

---

## How to Run

No installation, no `npm install`, no build step needed.

**Step 1 — Create `index.html`**

```html
<!DOCTYPE html>
<html>
  <head>
    <title>MiniReact</title>
  </head>
  <body>
    <div id="app"></div>
    <script src="mini-react.js"></script>
  </body>
</html>
```

**Step 2 — Open in browser**

Just open `index.html` in any browser. You'll see:

```js
Hello, JAMES OSIRE!
Count: 0
[ Increment ] 
[ Decrement ] 
[ Change Name ]
```

Clicking the buttons updates the UI instantly

---

# Architecture of the mini-react

### 1. Virtual DOM

The Virtual DOM is a plain JavaScript object that describes what the UI should look like — without touching the real DOM.

```js
This virtual node:
    { type: "h1", props: { children: ["Hello!"] } }

Represents this real DOM:
    <h1>Hello!</h1>
```

The reason React (and MiniReact) uses a virtual DOM is performance. Real DOM operations are expensive. By comparing two lightweight JS objects first and only updating what changed, unnecessary DOM mutations are avoided.

---

### 2. `Create-Element`

```js
function createElement(type, props = {}, ...children)
```

Builds a virtual node — a plain JS object with a `type` and `props`. This is exactly what JSX compiles to before hitting the browser.

```js
JSX codes;
    <button onClick={fn}>Click me</button>

Compiles to what browser actually sees;
    createElement("button", { onClick: fn }, "Click me")

Which produces this virtual node:
    { type: "button", props: { onClick: fn, children: ["Click me"] } }
```
---

### 3. `Create-DOM`

```js
function createDOM(vnode)
```

Takes a virtual node and builds a real DOM element from it. Handles three cases:

| Input | Output |
|---|---|
| String or number | `document.createTextNode()` |
| Component function | Calls it, then recurses on the result |
| HTML tag string | `document.createElement()` with props + children |

`diff` handles all updates after the ***first render***

---

### 4. `Apply-Props`

```js
function applyProps(dom, oldProps, newProps)
```

Applies attributes and event listeners to a real DOM element. Also cleans up old props that no longer exist in the new render.

Key behaviours:

- `onClick` → strips `on`, lowercases → `addEventListener("click", fn)`
- `className` → maps to `setAttribute("class", value)` (JS vs HTML naming difference)
- Removed props → `removeAttribute` or `removeEventListener` 
---

### 5. Diffing and Patching

```js
function diff(dom, oldVNode, newVNode, parent)
```
Compares the previous virtual DOM tree against the new one and surgically updates only what changed in the real DOM

```
CASE 1 → New node appeared, old didn't exist  
CASE 2 → Old node existed, new doesn't        
CASE 3 → Both are plain text                
CASE 4 → Element type changed (div → span)   
CASE 5 → Node is a component function    
CASE 6 → Same element type                    →
```

This is a simplified version of React's reconciliation algorithm. 
---

### 6. `useState`

```js
function useState(initialValue)
```

Simulates React's `useState` hook using an array of state slots and a cursor to track position.

```js
const states = [];
let cursor  = 0;  
```

How it works step by step:

```
render starts       → cursor = 0
useState(0) called  → reads/writes states[0], cursor = 1
useState("Jairus")  → reads/writes states[1], cursor = 2
render ends

setState called     → updates states[0], triggers rerender
rerender starts     → cursor = 0
useState(0) called  → correctly reads states[0] 
useState("Jairus")  → correctly reads states[1] 
```

Returns `[currentValue, setState]` — identical API to React.

---

### 7. `Re-render`

```js
function rerender()
```

Called automatically every time `setState` is triggered. Does three things:

1. Resets `cursor` to `0` so `useState` slots stay in correct order
2. Re-runs the root component to get a fresh virtual DOM tree
3. Calls `diff` to patch only what changed in the real DOM

---

### 8. `MiniReact.render`

```js
MiniReact.render(component, container)
```

The entry point. Equivalent to `ReactDOM.render()` or `ReactDOM.createRoot().render()`.

```js
MiniReact.render(App, document.getElementById("app"));
```

Does the initial render — builds the virtual DOM, creates real DOM from it, and mounts it into the container. All subsequent updates go through `rerender` and `diff`.

---

## The Golden Rule of Hooks

> **Never call hooks inside loops, conditions, or nested functions.**


`useState` relies on `cursor` incrementing in the **exact same order** on every render. If you put a `useState` call inside an `if` block that doesn't always run, the cursor gets out of sync — and every state after it reads from the wrong slot.

```js
function App() {
  if (someCondition) {
    const [x, setX] = useState(0);
  }
  const [y, setY] = useState("hi"); 
}

function App() {
  const [x, setX] = useState(0);   //slot 0
  const [y, setY] = useState("hi"); //slot 1
}
```

---

## React vs MiniReact

| Feature | React | MiniReact |
|---|---|---|
| Virtual DOM | ✅ | ✅ |
| createElement | ✅ | ✅ |
| useState | ✅ | ✅ |
| Diffing & patching | ✅ | ✅ (simplified) |
| Event handling | ✅ | ✅ |
| JSX support | ✅ | ❌ (use createElement directly) |
| Fiber architecture | ✅ | ❌ |
| useEffect | ✅ | ❌ |
| Keys for lists | ✅ | ❌ |
| Context API | ✅ | ❌ |
| Error boundaries | ✅ | ❌ |

MiniReact covers the **conceptual core**

---

## What's Not Included

- `useEffect` — side effects and cleanup
- `useRef` — mutable refs 
- `useContext` — global state sharing between components
- `useMemo` / `useCallback` — memoization hooks
- List keys — for array diffing
- Batched state updates — multiple `setState` calls in one render cycle
- Catching Errors in the component tree
- JSX compilation — use `createElement` directly

---