from jinja2 import Environment, FileSystemLoader, select_autoescape
from datetime import datetime
import os

TEMPLATE_DIR = os.path.dirname(os.path.abspath(__file__))

env = Environment(
    loader = FileSystemLoader(TEMPLATE_DIR),
    autoescape = select_autoescape(["html", "xml"])
)
env.globals["current_year"] = datetime.now().year

def render_template(template_name: str, **context) -> str:
    template = env.get_template(template_name)
    return template.render(**context)