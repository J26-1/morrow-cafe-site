import * as THREE from "three";

const root = document.documentElement;
const body = document.body;
const loader = document.querySelector(".loader");
const cursor = document.querySelector(".cursor-dot");
const menuToggle = document.querySelector(".menu-toggle");
const navPanel = document.querySelector(".nav-panel");
const siteHeader = document.querySelector(".site-header");
const timeNode = document.querySelector("#local-time");
const heroMedia = document.querySelector(".hero__media");
const serviceMap = document.querySelector(".service-map");
const reservationForm = document.querySelector(".reserve-form");

let pointerX = window.innerWidth * 0.5;
let pointerY = window.innerHeight * 0.5;
let scenePointerX = 0;
let scenePointerY = 0;

const setTime = () => {
  if (!timeNode) return;
  timeNode.textContent = new Intl.DateTimeFormat("en-SG", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Singapore"
  }).format(new Date());
};

setTime();
window.setInterval(setTime, 30_000);

window.addEventListener("load", () => {
  window.setTimeout(() => loader?.classList.add("is-hidden"), 520);
});

const updatePointerVars = (event) => {
  pointerX = event.clientX;
  pointerY = event.clientY;
  scenePointerX = (event.clientX / window.innerWidth) * 2 - 1;
  scenePointerY = -(event.clientY / window.innerHeight) * 2 + 1;
  root.style.setProperty("--cursor-x", `${event.clientX}px`);
  root.style.setProperty("--cursor-y", `${event.clientY}px`);
};

window.addEventListener("pointermove", updatePointerVars, { passive: true });

const moveCursor = () => {
  if (cursor) {
    cursor.style.transform = `translate3d(${pointerX - cursor.offsetWidth / 2}px, ${
      pointerY - cursor.offsetHeight / 2
    }px, 0)`;
  }
  requestAnimationFrame(moveCursor);
};
moveCursor();

document.querySelectorAll("a, button, input, select").forEach((node) => {
  node.addEventListener("pointerenter", () => cursor?.classList.add("is-active"));
  node.addEventListener("pointerleave", () => cursor?.classList.remove("is-active"));
});

document.querySelectorAll(".magnetic").forEach((node) => {
  node.addEventListener("pointermove", (event) => {
    const rect = node.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) * 0.18;
    const y = (event.clientY - rect.top - rect.height / 2) * 0.18;
    node.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  });

  node.addEventListener("pointerleave", () => {
    node.style.transform = "";
  });
});

menuToggle?.addEventListener("click", () => {
  const isOpen = body.classList.toggle("nav-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  navPanel?.setAttribute("aria-hidden", String(!isOpen));
});

navPanel?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    body.classList.remove("nav-open");
    menuToggle?.setAttribute("aria-expanded", "false");
    navPanel.setAttribute("aria-hidden", "true");
  });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { rootMargin: "0px 0px -12% 0px", threshold: 0.16 }
);

document.querySelectorAll(".reveal").forEach((node) => revealObserver.observe(node));

const serviceObserver = new IntersectionObserver(
  (entries) => {
    const active = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (active) {
      root.style.setProperty("--section-tone", active.target.dataset.tone || "#eee9de");
    }
  },
  { threshold: [0.28, 0.42, 0.6] }
);

document.querySelectorAll(".service-card").forEach((node) => serviceObserver.observe(node));

const onScroll = () => {
  const scrollY = window.scrollY;
  root.style.setProperty("--scroll", String(scrollY));

  if (siteHeader && serviceMap) {
    const darkStart = serviceMap.offsetTop - 72;
    const darkEnd = serviceMap.offsetTop + serviceMap.offsetHeight - 72;
    siteHeader.classList.toggle("is-light", scrollY >= darkStart && scrollY < darkEnd);
  }

  if (heroMedia) {
    const scale = Math.max(0.92, 1 - scrollY / 5200);
    const radius = Math.max(14, 22 - scrollY / 80);
    heroMedia.style.transform = `translateY(${scrollY * -0.055}px) scale(${scale})`;
    heroMedia.style.borderRadius = `${radius}px`;
  }
};

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

reservationForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const button = reservationForm.querySelector("button");
  if (!button) return;
  const originalText = button.textContent;
  button.textContent = "Request received";
  button.disabled = true;

  window.setTimeout(() => {
    button.textContent = originalText;
    button.disabled = false;
    reservationForm.reset();
  }, 2200);
});

const createSteam = (material, offsetX) => {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(offsetX, 0.82, 0),
    new THREE.Vector3(offsetX + 0.12, 1.25, -0.06),
    new THREE.Vector3(offsetX - 0.08, 1.72, 0.05),
    new THREE.Vector3(offsetX + 0.1, 2.15, 0)
  ]);
  const geometry = new THREE.TubeGeometry(curve, 48, 0.012, 8, false);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.userData.phase = offsetX * 8;
  return mesh;
};

const initThree = () => {
  const canvas = document.querySelector("#morrow-scene");
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0.6, 7);

  const group = new THREE.Group();
  group.position.set(2.45, -1, 0);
  group.scale.setScalar(0.82);
  scene.add(group);

  const keyLight = new THREE.DirectionalLight(0xfff3dc, 2.5);
  keyLight.position.set(-3, 4, 5);
  scene.add(keyLight);

  const fillLight = new THREE.HemisphereLight(0xf8f2e7, 0x85614b, 1.4);
  scene.add(fillLight);

  const cupMaterial = new THREE.MeshStandardMaterial({
    color: 0xf5ead7,
    roughness: 0.42,
    metalness: 0.05
  });
  const coffeeMaterial = new THREE.MeshStandardMaterial({
    color: 0x5b2f21,
    roughness: 0.34
  });
  const saucerMaterial = new THREE.MeshStandardMaterial({
    color: 0xd8d0bd,
    roughness: 0.6
  });
  const accentMaterial = new THREE.MeshStandardMaterial({
    color: 0xc95736,
    roughness: 0.5
  });
  const steamMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.52,
    roughness: 0.1
  });

  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.48, 0.16, 96), saucerMaterial);
  saucer.position.y = -0.68;
  group.add(saucer);

  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.58, 1.08, 96, 1, true), cupMaterial);
  cup.position.y = -0.08;
  group.add(cup);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.035, 14, 96), cupMaterial);
  rim.position.y = 0.48;
  rim.rotation.x = Math.PI / 2;
  group.add(rim);

  const coffee = new THREE.Mesh(new THREE.CylinderGeometry(0.69, 0.69, 0.018, 96), coffeeMaterial);
  coffee.position.y = 0.49;
  group.add(coffee);

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 16, 64, Math.PI * 1.34), cupMaterial);
  handle.position.set(0.78, -0.05, 0);
  handle.rotation.set(0, 0, Math.PI * 0.5);
  group.add(handle);

  const flower = new THREE.Group();
  flower.position.set(-0.54, 0.54, 0.18);
  for (let index = 0; index < 6; index += 1) {
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 16), accentMaterial);
    petal.scale.set(0.55, 1.55, 0.18);
    petal.position.set(Math.cos((index / 6) * Math.PI * 2) * 0.15, Math.sin((index / 6) * Math.PI * 2) * 0.15, 0);
    petal.rotation.z = (index / 6) * Math.PI * 2;
    flower.add(petal);
  }
  group.add(flower);

  [-0.26, 0, 0.24].forEach((offset) => group.add(createSteam(steamMaterial, offset)));

  const beans = new THREE.Group();
  beans.position.set(-1.58, -0.5, 0.2);
  for (let index = 0; index < 5; index += 1) {
    const bean = new THREE.Mesh(new THREE.SphereGeometry(0.16, 32, 16), coffeeMaterial);
    bean.scale.set(1.35, 0.72, 0.55);
    bean.position.set(Math.cos(index * 1.3) * 0.32, Math.sin(index * 1.7) * 0.18, index * 0.025);
    bean.rotation.set(0.45, index, index * 0.7);
    beans.add(bean);
  }
  group.add(beans);

  const resize = () => {
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  window.addEventListener("resize", resize);
  resize();

  const clock = new THREE.Clock();

  const render = () => {
    const elapsed = clock.getElapsedTime();
    group.rotation.y = Math.sin(elapsed * 0.32) * 0.18 + scenePointerX * 0.18;
    group.rotation.x = Math.sin(elapsed * 0.21) * 0.05 + scenePointerY * 0.05;
    group.position.y = -0.82 + Math.sin(elapsed * 0.7) * 0.05;

    group.children.forEach((child) => {
      if (child.userData.phase !== undefined) {
        child.position.x = Math.sin(elapsed * 1.3 + child.userData.phase) * 0.035;
        child.material.opacity = 0.35 + Math.sin(elapsed * 1.8 + child.userData.phase) * 0.12;
      }
    });

    beans.rotation.z = elapsed * 0.2;
    flower.rotation.z = elapsed * 0.16;
    renderer.render(scene, camera);
    requestAnimationFrame(render);
  };

  render();
};

initThree();
