
// THE MINI-REACT---JAVASCRIPT SIMULATION OF REACT FRAMEWORK
    // 1. UseState
    // 2. Components
    // 3. Virtual DOM
    // 4. Diffing
 
 

// Holds all state values across every useState call
const states = [];
// Tracks which useState call we're currently on
let cursor = 0;
// Holds the current virtual DOM tree so we can differentiate
let currentVDOM = null;
// The root component function
let rootComponent = null;
// The real DOM element we're mounting into
let rootContainer = null;
 
// CREATING THE VIRTUAL DOM
function createElement(type, props = {}, ...children) {
  return {
    type,
    props: {
      ...props,
      // flatten nested arrays and filter out null/undefined/boolean values
      children: children.flat().filter(c => c !== null && c !== undefined && c !== false)
    }
  };
}
 
// BUILDING REAL DOM FROM THE VIRTUAL DOM - THE VNODE
function createDOM(vnode) {
  if (typeof vnode === "string" || typeof vnode === "number") {
    return document.createTextNode(vnode);
  }
 
  if (typeof vnode.type === "function") {
    const componentVNode = vnode.type(vnode.props);
    return createDOM(componentVNode);
  }
 
  // Create the real DOM element like <div>
  const dom = document.createElement(vnode.type);
 
  // Applies for (attributes + event listeners)
  applyProps(dom, {}, vnode.props);
 
  // Creates and appends children
  vnode.props.children.forEach(child => {
    dom.appendChild(createDOM(child));
  });
 
  return dom;
}
 
 
// Sets attributes and event listeners on a real DOM element and remove old ones
function applyProps(dom, oldProps = {}, newProps = {}) {
 
  // Remove props that no longer exist
  Object.keys(oldProps).forEach(key => {

    if (key === "children") return;

    if (!(key in newProps)) {
      if (key.startsWith("on")) {
        const event = key.slice(2).toLowerCase();
        dom.removeEventListener(event, oldProps[key]);
      } else {
        dom.removeAttribute(key);
      }
    }
  });
 
  // Set new the props
  Object.keys(newProps).forEach(key => {
    if (key === "children") return;
 
    if (key.startsWith("on")) {
      const event = key.slice(2).toLowerCase();

      if (oldProps[key]) dom.removeEventListener(event, oldProps[key]);

      dom.addEventListener(event, newProps[key]);
 
    } else if (key === "className") {
      
      dom.setAttribute("class", newProps[key]);
 
    } else {
      dom.setAttribute(key, newProps[key]);
    }
  });
}
 
 
// DIFFING
function diff(dom, oldVNode, newVNode, parent) {
 
  // CASE 1 — add new node 
  if (!oldVNode && newVNode) {
    parent.appendChild(createDOM(newVNode));
    return;
  }
 
  // CASE 2 —remove old node 
  if (oldVNode && !newVNode) {
    parent.removeChild(dom);
    return;
  }
 
  // CASE 3 — both are plain text
  if (typeof newVNode === "string" || typeof newVNode === "number") {
    if (dom.textContent !== String(newVNode)) {
      dom.textContent = newVNode; // only update if text changed
    }
    return;
  }
 
  // CASE 4 — element type changed entirely (e.g div → span) → replace
  if (oldVNode.type !== newVNode.type) {
    parent.replaceChild(createDOM(newVNode), dom);
    return;
  }
 
  // CASE 5 — component function → re-call it and diff its output
  if (typeof newVNode.type === "function") {
    const oldChild = oldVNode.type(oldVNode.props);
    const newChild = newVNode.type(newVNode.props);
    diff(dom, oldChild, newChild, parent);
    return;
  }
 
  // CASE 6 — same element type → update only changed props
  applyProps(dom, oldVNode.props, newVNode.props);
 
  // Diff children recursively
  const oldChildren = oldVNode.props.children || [];
  const newChildren = newVNode.props.children || [];
  const max = Math.max(oldChildren.length, newChildren.length);
 
  for (let i = 0; i < max; i++) {
    diff(
      dom.childNodes[i],   // real DOM child
      oldChildren[i],      // old virtual child
      newChildren[i],      // new virtual child
      dom                  // parent real DOM node
    );
  }
}
 
 
// THEE USESTATE
function useState(initialValue) {
  const index = cursor;     //capture slot for this specific state
 
  // Only set initial value on first render
  if (states[index] === undefined) {
    states[index] = initialValue;
  }
 
  function setState(newValue) {
    states[index] = newValue; 
    rerender();            
  }
 
  cursor++; // move to next slot for the next useState call
  return [states[index], setState];
}
 
 
//  RE-RENDERS
function rerender() {
  cursor = 0;       // reset cursor
 
  const newVDOM = rootComponent();
 
  // Diff new virtual DOM against old, patch only what changed
  diff(rootContainer.firstChild, currentVDOM, newVDOM, rootContainer);
 
  currentVDOM = newVDOM; // save as the new current tree
}
 
 
// MiniReact PUBLIC API 
const MiniReact = {
 
  createElement,
  render(component, container) {
    rootComponent = component;
    rootContainer = container;
 
    cursor = 0;
    currentVDOM = rootComponent();                    
    rootContainer.appendChild(createDOM(currentVDOM)); 
  }
};
 
function App() {
  const [count, setCount] = useState(0);
  const [name, setName]   = useState("JAMES OSIRE");
 
  // Return a virtual DOM tree — just like JSX compiles down to
  return MiniReact.createElement("div", { className: "app" },
    MiniReact.createElement("h1", {}, `Hello, ${name}!`),
    MiniReact.createElement("p",  {}, `Count: ${count}`),
    MiniReact.createElement("button", { onClick: () => setCount(count + 1) }, "Increment"),
    MiniReact.createElement("button", { onClick: () => setCount(count - 1) }, "Decrement"),
    MiniReact.createElement("button", { onClick: () => setName("Elly") },     "Change Name")
  );
}
 
// Mount the App into the real DOM
MiniReact.render(App, document.getElementById("app"));
 