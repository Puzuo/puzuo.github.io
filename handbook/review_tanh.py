class ReviewTanhHead:
    interface_version = 1

    def validate(self, options):
        if options:
            raise ValueError("review-tanh takes no options")

    def build(self, input_size, output_size, options):
        from torch import nn

        return nn.Sequential(
            nn.Linear(input_size, 64), nn.Tanh(), nn.Linear(64, output_size)
        )


COMPONENTS = {"review-tanh": ReviewTanhHead}
