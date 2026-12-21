  const float tau = 6.28318530718;
  vec2 offsetAt(vec2 p, vec4 shift, vec4 wave) {
    return shift.xy * sin(clockData.x * shift.z + shift.w + dot(p, wave.xy));
  }

  // Crossfade two half-period offsets so the flow never stretches across a reset.
  vec3 advect(vec3 base, vec2 q, vec4 drift, float weight) {
    if (weight <= 0.0 || drift.z == 0.0) return base;
    float a = fract(clockData.x * drift.z + drift.w);
    float b = fract(a + 0.5);
    vec2 v = drift.xy * clockData.y / sceneInfo.xy;
    vec3 ca = texture2D(cc_spriteTexture, q - v * (a - 0.5)).rgb;
    vec3 cb = texture2D(cc_spriteTexture, q - v * (b - 0.5)).rgb;
    return mix(base, mix(cb, ca, 0.5 - 0.5 * cos(tau * a)), weight);
  }

  float rainSheet(vec2 p, vec2 cell, float speed, float lengthPx, float widthPx) {
    vec2 grid = (p - vec2(0.0, clockData.x * speed)) / cell;
    vec3 seed = texture2D(noiseMap, (mod(floor(grid), 256.0) + 0.5) / 256.0).rgb;
    vec2 d = abs((fract(grid) - (seed.xy * 0.6 + 0.2)) * cell);
    return (1.0 - smoothstep(0.0, widthPx, d.x)) * (1.0 - smoothstep(0.0, lengthPx, d.y)) * seed.z;
  }

  #if USE_RACK
    float focusArea(vec2 p, vec4 area) {
      return 1.0 - smoothstep(0.48, 1.0, length((p - area.xy) / max(area.zw, vec2(1.0))));
    }
  #endif

  #if USE_BACKGROUND
  vec4 backgroundColor () {
    // Convert the cover-cropped texture back to the visible stage, origin at top left.
    vec2 st = (uv0 - 0.5) * sceneInfo.xy + 0.5;
    vec2 p = st * ambientData.zw;
    float t = clockData.x;
    vec3 light = ambientTint.rgb * ambientTint.a;
    vec2 q = uv0;
    float caustic = 0.0;
    if (waterData.x > 0.0) {
      vec2 region = smoothstep(waterData.yz - 0.08, waterData.yz + 0.12, st);
      float amount = region.x * region.y * waterData.x;
      float phase = t * max(0.2, waterData.w);
      float wave = sin(0.092*p.y + 1.3*sin(0.018*p.x + phase) + 1.7*phase);
      float ripple = cos(0.17*p.y - 0.031*p.x + 1.4*wave - phase);
      q += amount * vec2(wave + ripple, ripple * 1.4) / (ambientData.zw * sceneInfo.xy);
      caustic = 0.16 * amount * smoothstep(1.15, 2.0, wave + ripple);
    }
    vec4 base = texture2D(cc_spriteTexture, clamp(q, 0.0, 1.0));
    vec3 col = base.rgb;
    if (ambientData.x > 0.0) {
      float lamps = smoothstep(0.53, 0.92, dot(col, vec3(0.299, 0.587, 0.114)));
      float pulse = 0.27*sin(4.2*t) + 0.15*sin(9.7*t + 0.5) + 0.08*sin(16.1*t);
      col += light * lamps * ambientData.x * pulse;
    }
    if (beamAxis.x > 0.0) {
      float x = (st.x - beamAxis.y + beamAxis.z * st.y) / (0.12 + 0.42 * st.y);
      float beam = (1.0 - smoothstep(0.1, 1.0, abs(x))) * (1.0 - st.y);
      caustic += beam * beamAxis.x * (0.7 + 0.2*cos(14.0*x + sin(t)) + 0.1*cos(31.0*x - t));
    }
    col += (1.0 - col) * light * caustic;
    if (fogData.x > 0.0) {
      float band = 1.0 - smoothstep(0.0, max(0.08, fogData.z), abs(st.y - fogData.y));
      vec2 drift = vec2(t * fogData.w * 0.09, 0.0);
      vec2 f = p * vec2(0.006, 0.012);
      float haze = texture2D(noiseMap, fract((f - drift) / 256.0)).r * 0.65
                 + texture2D(noiseMap, fract((f * 2.7 - drift * 2.0) / 256.0)).g * 0.35;
      col = mix(col, light, 0.44 * band * fogData.x * smoothstep(0.1, 0.9, haze));
    }
    if (rainData.x > 0.0) {
      float dx = rainData.y * p.y;
      float rain = 0.36 * rainSheet(p + vec2(dx, 0.0), vec2(17.0,184.0), 580.0, 15.0, 1.1)
                 + 0.54 * rainSheet(p + vec2(1.15*dx, 0.0), vec2(31.0,239.0), 950.0, 28.0, 1.75);
      col = mix(col, vec3(0.76, 0.86, 0.98), clamp(rain * rainData.x, 0.0, 1.0));
    }
    if (flashTime.x > 0.0) {
      float d = mod(t + 1.8, max(3.5, flashTime.y));
      float flash = exp(-abs(d - 0.12)*31.0) + 0.62*exp(-abs(d - 0.34)*39.0);
      col += (1.0 - col) * vec3(0.78, 0.86, 1.0) * flashTime.x * flash;
    }
    col *= 1.0 - 0.45 * ambientData.y * smoothstep(0.28, 0.72, length(st - 0.5));
    return vec4(col, base.a) * vec4(1.0);
  }
  #endif

  vec4 frag () {
    #if USE_BACKGROUND
    return backgroundColor();
    #else
    vec2 p = uv0 * sceneInfo.xy;
    vec3 matte = texture2D(matteMap, uv0).rgb;
    float alpha = sceneInfo.z > 0.5 ? (sceneInfo.z > 1.5 ? matte.b : texture2D(coverMap, uv0).r) : 1.0;
    if (alpha <= 0.0) return vec4(0.0);
    vec3 col;
    if (matte.b > 0.001) {
      col = texture2D(cc_spriteTexture, uv0).rgb;
    } else {
      vec3 w = texture2D(fieldMap, uv0).rgb;
      vec2 v = w.r * offsetAt(p, shiftR, waveR) + w.g * offsetAt(p, shiftG, waveG)
             + w.b * offsetAt(p, shiftB, waveB);
      v.x += clockData.z * matte.r * sceneInfo.w;
      vec2 q = uv0 - v * clockData.y / sceneInfo.xy;
      col = texture2D(cc_spriteTexture, q).rgb;
      col = advect(col, q, driftR, w.r);
      col = advect(col, q, driftG, w.g);
      col = advect(col, q, driftB, w.b);

      if (beamTint.a > 0.0) {
        vec2 ray = p - beamAxis.xy;
        float h = dot(ray, beamAxis.zw);
        float lateral = dot(ray, vec2(-beamAxis.w, beamAxis.z));
        float t = clockData.x * beamShape.z;
        float u = lateral / (beamShape.x + 0.49 * max(h, 0.0)) + 0.045 * sin(t);
        float light = (0.68 + 0.19 * cos(13.0*u + 0.4*sin(t)) + 0.09 * cos(26.0*u - t))
          * smoothstep(-6.0, 26.0, h) * (1.0 - smoothstep(0.33, 1.1, abs(u)))
          * (1.0 - smoothstep(0.2 * beamShape.y, beamShape.y, h));
        col += (1.0 - col) * beamTint.rgb * beamTint.a * light * (0.38 + 0.62 * matte.r);
      }
      if (rainTint.a > 0.0) {
        vec2 d = rainData.xy;
        vec2 r = vec2(dot(p, vec2(d.y, -d.x)), dot(p, d));
        float rain = 0.42 * rainSheet(r, vec2(17.0,184.0), rainData.z*0.59, 15.0, 1.1)
                   + 0.59 * rainSheet(r, vec2(31.0,239.0), rainData.z, 28.0, 1.75)
                   + 0.24 * rainSheet(r, vec2(69.0,466.0), rainData.z*1.52, 53.0, 4.9);
        col = mix(col, rainTint.rgb, clamp(rain * rainTint.a * matte.r, 0.0, 1.0));
      }
      if (fogTint.a > 0.0) {
        vec2 t = fogData.xy * fogData.z * clockData.x;
        vec2 scale = vec2(1.0, 1.8) / (256.0 * fogData.w);
        float fog = texture2D(noiseMap, fract((p - t) * scale)).r * 0.55
                  + texture2D(noiseMap, fract((p - t * 1.65) * scale * 2.7)).g * 0.3
                  + texture2D(noiseMap, fract((p - t * 0.55) * scale * 5.3)).b * 0.15;
        col = mix(col, fogTint.rgb, smoothstep(0.2, 0.9, fog) * fogTint.a * matte.r);
      }
      float delta = clockData.x - flashTime.x;
      if (delta >= 0.0 && delta < flashTime.w) {
        float flash = exp(-delta * 9.0) + flashTime.z * exp(-abs(delta - flashTime.y) * 32.0);
        col += (1.0 - col) * flashTint.rgb * flashTint.a * flash * (0.32 + 0.68 * matte.g);
      }
    }

    #if USE_RACK
      float radius = mix(focusArea(p, rackFrom), focusArea(p, rackTo), clockData.w) * rackInfo.x;
      if (radius > 0.01) {
        vec2 stepUV = vec2(radius) / sceneInfo.xy;
        vec2 u = vec2(stepUV.x, 0.0), v = vec2(0.0, stepUV.y);
        vec3 blur = texture2D(cc_spriteTexture, uv0 + u).rgb + texture2D(cc_spriteTexture, uv0 - u).rgb
                  + texture2D(cc_spriteTexture, uv0 + v).rgb + texture2D(cc_spriteTexture, uv0 - v).rgb;
        col = mix(col, blur * 0.25, 0.76 * smoothstep(0.05, 1.0, radius));
      }
    #endif
    return vec4(col, alpha) * vec4(1.0);
    #endif
  }
