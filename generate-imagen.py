#!/usr/bin/env python3
"""
Helper script to generate images using Vertex AI Imagen 3.0
Called by Next.js API route
"""

import os
import sys
import json
import base64
from typing import Literal

# Load environment from .env.local
try:
    from dotenv import load_dotenv
    load_dotenv('.env.local')
except ImportError:
    pass


AspectRatio = Literal['1:1', '9:16', '16:9', '4:3', '3:4']


def generate_image(prompt: str, aspect_ratio: str = '1:1') -> int:
    """Generate image using Vertex AI Imagen 3.0"""
    try:
        import vertexai
        from vertexai.preview.vision_models import ImageGenerationModel

        # Get config from environment
        project_id = os.getenv('GOOGLE_CLOUD_PROJECT_ID', 'genaiscar')
        location = os.getenv('GOOGLE_CLOUD_LOCATION', 'us-central1')

        # Initialize Vertex AI
        vertexai.init(project=project_id, location=location)

        # Load model
        model = ImageGenerationModel.from_pretrained(
            "imagen-3.0-generate-001"
        )

        # Validate and cast aspect_ratio to proper type
        valid_ratios: list[AspectRatio] = [
            '1:1', '9:16', '16:9', '4:3', '3:4'
        ]
        validated_ratio: AspectRatio = (
            aspect_ratio if aspect_ratio in valid_ratios else '1:1'
        )  # type: ignore

        # Generate image
        images = model.generate_images(
            prompt=prompt,
            number_of_images=1,
            language="en",
            aspect_ratio=validated_ratio,
            safety_filter_level="block_some",
            person_generation="allow_adult",
        )

        # Convert to base64
        image_bytes = images[0]._image_bytes
        image_base64 = base64.b64encode(image_bytes).decode('utf-8')
        image_data_url = f"data:image/png;base64,{image_base64}"

        # Return result as JSON
        result = {
            'success': True,
            'imageUrl': image_data_url,
            'imageData': image_base64,
            'size': len(image_bytes),
            'format': 'png'
        }

        print(json.dumps(result))
        return 0

    except Exception as e:
        error_result = {
            'success': False,
            'error': str(e)
        }
        print(json.dumps(error_result))
        return 1


if __name__ == '__main__':
    if len(sys.argv) < 2:
        print(json.dumps({
            'success': False,
            'error': 'Usage: generate-imagen.py <prompt> [aspect_ratio]'
        }))
        sys.exit(1)

    prompt = sys.argv[1]
    aspect_ratio = sys.argv[2] if len(sys.argv) > 2 else '1:1'

    sys.exit(generate_image(prompt, aspect_ratio))
