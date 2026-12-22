"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";
import type { HeroProps } from "./three/hero";
import Scene from "./three/Scene";

const load = () => import("./three/hero");
const onPick: HeroProps["onPick"] = (kind) => dispatchEvent(new CustomEvent("pick-label", { detail: kind }));

/** The portrait shows at once; the 3D set takes its place when it is ready. */
export default function HeroStage({ portrait }: { portrait: StaticImageData }) {
  const [props, setProps] = useState<HeroProps | null>(null);
  return (
    <Scene load={load} props={props} steps={6} label="Building the 3D set" className="hero-stage" idle>
      <div className="face" data-tag="PERSON">
        <Image
          src={portrait}
          alt="Portrait of Malik Hashir Shakeel"
          sizes="(max-width: 940px) 60vw, 340px"
          preload
          ref={(img) => {
            if (!img || props) return;
            // decode() also covers images that finished before hydration.
            img.decode().then(() => setProps({ portrait: img, onPick }), () => {});
          }}
        />
      </div>
    </Scene>
  );
}
