from PIL import Image

from app.analyzers.base import BaseAnalyzer
from app.models import (
    AnalysisResult,
    DatasetConfig,
    Finding,
    ImageBatch,
)


class CorruptionAnalyzer(BaseAnalyzer):

    @property
    def name(self) -> str:
        return "corruption"

    def analyze(
        self,
        working_dataset: ImageBatch,
        config: DatasetConfig,
    ) -> AnalysisResult:

        findings = []

        for image in working_dataset.images:

            try:

                with Image.open(image.path) as img:

                    img.verify()

            except Exception as exc:

                findings.append(
                    Finding(
                        image_id=image.id,
                        issue_type="corrupted",
                        severity="high",
                        reason=(
                            f"Image could not be decoded: "
                            f"{type(exc).__name__}"
                        ),
                    )
                )

        return AnalysisResult(
            analyzer=self.name,
            images_checked=len(working_dataset.images),
            findings=findings,
        )