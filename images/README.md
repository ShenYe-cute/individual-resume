# Portfolio Website - Image Assets

This folder contains local image assets for the portfolio website.

## Usage

The website currently uses **external image sources**:
- Avatar: DiceBear API (generates avatars programmatically)
- Project images: Unsplash CDN

## To Use Local Images

1. Add your images to this folder
2. Update `index.html` image paths:

```html
<!-- Change from external URL -->
<img src="https://images.unsplash.com/..." alt="Project">

<!-- To local path -->
<img src="images/your-image.jpg" alt="Project">
```

## Recommended Image Sizes

| Element | Recommended Size |
|---------|----------------|
| Avatar | 400x400px (square) |
| Project thumbnail | 600x400px |
| Hero background | 1920x1080px |

## Image Format

- Use **WebP** for best performance
- Fallback to **PNG** or **JPG**
- Keep file sizes under 500KB where possible
