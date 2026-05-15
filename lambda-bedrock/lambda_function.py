import json
import os
import boto3

bedrock = boto3.client("bedrock-runtime", region_name=os.environ.get("AWS_REGION", "us-east-1"))
MODEL_ID = os.environ.get("MODEL_ID", "amazon.nova-lite-v1:0")

CORS_HEADERS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Allow-Methods": "OPTIONS,POST",
}

def lambda_handler(event, context):
    if event.get("requestContext", {}).get("http", {}).get("method") == "OPTIONS":
        return {"statusCode": 200, "headers": CORS_HEADERS, "body": ""}

    try:
        body = json.loads(event.get("body") or "{}")
        guest = body.get("guestName", "Guest")
        bride = body.get("bride", "Shaik Farhana")
        groom = body.get("groom", "Mohammad Ayub")

        prompt = f"Write a short, warm, respectful Muslim wedding invitation welcome message for {guest}. Couple names: {bride} and {groom}. Keep it under 45 words."

        # Amazon Nova format on Bedrock Converse-style via InvokeModel
        payload = {
            "messages": [
                {"role": "user", "content": [{"text": prompt}]}
            ],
            "inferenceConfig": {"maxTokens": 120, "temperature": 0.7}
        }

        response = bedrock.invoke_model(
            modelId=MODEL_ID,
            body=json.dumps(payload),
            contentType="application/json",
            accept="application/json",
        )
        result = json.loads(response["body"].read())
        greeting = result.get("output", {}).get("message", {}).get("content", [{}])[0].get("text", "Welcome to the wedding invitation.")

        return {
            "statusCode": 200,
            "headers": CORS_HEADERS,
            "body": json.dumps({"greeting": greeting})
        }
    except Exception as e:
        return {
            "statusCode": 500,
            "headers": CORS_HEADERS,
            "body": json.dumps({"error": str(e), "greeting": "Welcome to our wedding invitation."})
        }
